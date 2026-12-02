import { fontesSemSinal } from '../regras/sinal';

interface LinhaSinal {
  id: string;
  ultimo_sinal_em: string | null;
  sem_sinal_aberto: number;
}

export async function verificarSinais(
  db: D1Database,
  agora: Date,
  novoId: () => string,
): Promise<void> {
  const { results } = await db
    .prepare(
      `SELECT f.id, f.ultimo_sinal_em,
         EXISTS (
           SELECT 1 FROM incidentes i
           WHERE i.fonte_id = f.id AND i.recurso_id IS NULL
             AND i.motivo = 'sem_sinal' AND i.resolvido_em IS NULL
         ) AS sem_sinal_aberto
       FROM fontes f
       WHERE f.tipo = 'vps' AND f.arquivada_em IS NULL`,
    )
    .all<LinhaSinal>();

  const ids = fontesSemSinal(
    results.map((linha) => ({
      id: linha.id,
      ultimoSinalEm: linha.ultimo_sinal_em,
      semSinalAberto: linha.sem_sinal_aberto === 1,
    })),
    agora,
  );

  if (ids.length === 0) {
    return;
  }

  const quando = agora.toISOString();
  const comandos: D1PreparedStatement[] = [];
  for (const id of ids) {
    comandos.push(
      db
        .prepare(
          `INSERT INTO incidentes (id, fonte_id, recurso_id, motivo, gravidade, aberto_em)
           VALUES (?, ?, NULL, 'sem_sinal', 'critico', ?)
           ON CONFLICT DO NOTHING`,
        )
        .bind(novoId(), id, quando),
      db
        .prepare(
          `UPDATE recursos SET estado = 'sem_informacao', atualizado_em = ?
           WHERE fonte_id = ? AND arquivado_em IS NULL`,
        )
        .bind(quando, id),
    );
  }

  await db.batch(comandos);
  console.log(`Sem sinal: ${ids.length} VPS`);
}
