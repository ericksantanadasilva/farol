import { testarUrl } from '../http/testar';
import { avaliarHttp, respostaOk } from '../regras/http';

interface LinhaSite {
  fonte_id: string;
  url: string;
  recurso_id: string | null;
  falhas_seguidas: number | null;
  sucessos_seguidos: number | null;
  problema_desde: string | null;
  incidente_id: string | null;
}

export async function verificarSites(
  db: D1Database,
  agora: Date,
  novoId: () => string,
): Promise<void> {
  const { results: sites } = await db
    .prepare(
      `SELECT f.id AS fonte_id, f.url,
         r.id AS recurso_id, r.falhas_seguidas, r.sucessos_seguidos, r.problema_desde,
         (SELECT i.id FROM incidentes i
          WHERE i.recurso_id = r.id AND i.resolvido_em IS NULL) AS incidente_id
       FROM fontes f
       LEFT JOIN recursos r ON r.fonte_id = f.id AND r.tipo = 'url'
       WHERE f.tipo = 'http' AND f.arquivada_em IS NULL
         AND (r.id IS NULL OR r.arquivado_em IS NULL)`,
    )
    .all<LinhaSite>();

  if (sites.length === 0) {
    return;
  }

  const resultados = await Promise.all(
    sites.map((site) => testarUrl(site.url)),
  );
  const quando = agora.toISOString();
  const comandos: D1PreparedStatement[] = [];

  sites.forEach((site, indice) => {
    const teste = resultados[indice];
    const decisao = avaliarHttp(
      {
        falhasSeguidas: site.falhas_seguidas ?? 0,
        sucessosSeguidos: site.sucessos_seguidos ?? 0,
        problemaDesde: site.problema_desde,
        motivoAberto: site.incidente_id ? 'http_falha' : null,
      },
      respostaOk(teste.status),
      agora,
    );
    const detalhes = JSON.stringify(teste);
    const recursoId = site.recurso_id ?? novoId();

    if (site.recurso_id) {
      comandos.push(
        db
          .prepare(
            `UPDATE recursos SET estado = ?, detalhes = ?, problema_desde = ?,
               falhas_seguidas = ?, sucessos_seguidos = ?, atualizado_em = ?
             WHERE id = ?`,
          )
          .bind(
            decisao.estado,
            detalhes,
            decisao.problemaDesde,
            decisao.falhasSeguidas,
            decisao.sucessosSeguidos,
            quando,
            recursoId,
          ),
      );
    } else {
      comandos.push(
        db
          .prepare(
            `INSERT INTO recursos (id, fonte_id, tipo, nome, estado, detalhes, problema_desde,
               falhas_seguidas, sucessos_seguidos, atualizado_em)
             VALUES (?, ?, 'url', 'principal', ?, ?, ?, ?, ?, ?)`,
          )
          .bind(
            recursoId,
            site.fonte_id,
            decisao.estado,
            detalhes,
            decisao.problemaDesde,
            decisao.falhasSeguidas,
            decisao.sucessosSeguidos,
            quando,
          ),
      );
    }

    comandos.push(
      db
        .prepare('UPDATE fontes SET ultimo_sinal_em = ? WHERE id = ?')
        .bind(quando, site.fonte_id),
    );

    if (decisao.resolver && site.incidente_id) {
      comandos.push(
        db
          .prepare('UPDATE incidentes SET resolvido_em = ? WHERE id = ?')
          .bind(quando, site.incidente_id),
      );
    }
    if (decisao.abrir) {
      comandos.push(
        db
          .prepare(
            `INSERT INTO incidentes (id, fonte_id, recurso_id, motivo, gravidade, aberto_em)
             VALUES (?, ?, ?, ?, 'critico', ?)
             ON CONFLICT DO NOTHING`,
          )
          .bind(novoId(), site.fonte_id, recursoId, decisao.abrir, quando),
      );
    }
  });

  await db.batch(comandos);
  console.log(`Sites: ${sites.length} testados`);
}
