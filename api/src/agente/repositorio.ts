import type { EstadoFonte, Plano, TipoRecurso } from '../regras/processar';
import type { Relatorio } from './contrato';
import { precisaGravar } from '../regras/gravacao';

interface LinhaRecurso {
  id: string;
  tipo: TipoRecurso;
  nome: string;
  problema_desde: string | null;
  arquivado_em: string | null;
}

interface LinhaIncidente {
  id: string;
  recurso_id: string | null;
  motivo: string;
}

interface LinhaAjustes {
  disco_aviso: number;
  disco_critico: number;
}

interface LinhaGravada {
  id: string;
  estado: string;
  detalhes: string | null;
  problema_desde: string | null;
  atualizado_em: string;
}

export async function carregarEstado(
  db: D1Database,
  fonteId: string,
): Promise<EstadoFonte> {
  const [recursos, incidentes, ajustes] = await Promise.all([
    db
      .prepare(
        'SELECT id, tipo, nome, problema_desde, arquivado_em FROM recursos WHERE fonte_id = ?',
      )
      .bind(fonteId)
      .all<LinhaRecurso>(),
    db
      .prepare(
        'SELECT id, recurso_id, motivo FROM incidentes WHERE fonte_id = ? AND resolvido_em IS NULL',
      )
      .bind(fonteId)
      .all<LinhaIncidente>(),
    db
      .prepare('SELECT disco_aviso, disco_critico FROM ajustes WHERE id = 1')
      .first<LinhaAjustes>(),
  ]);

  if (!ajustes) {
    throw new Error('A tabela de ajustes está vazia');
  }

  return {
    recursos: recursos.results.map((r) => ({
      id: r.id,
      tipo: r.tipo,
      nome: r.nome,
      problemaDesde: r.problema_desde,
      arquivado: r.arquivado_em !== null,
    })),
    incidentesAbertos: incidentes.results.map((i) => ({
      id: i.id,
      recursoId: i.recurso_id,
      motivo: i.motivo,
    })),
    limitesDisco: {
      aviso: ajustes.disco_aviso,
      critico: ajustes.disco_critico,
    },
  };
}

export async function aplicarPlano(
  db: D1Database,
  fonteId: string,
  relatorio: Relatorio,
  plano: Plano,
  agora: Date,
  novoId: () => string,
): Promise<void> {
  const quando = agora.toISOString();

  const { results: gravados } = await db
    .prepare(
      'SELECT id, estado, detalhes, problema_desde, atualizado_em FROM recursos WHERE fonte_id = ?',
    )
    .bind(fonteId)
    .all<LinhaGravada>();
  const anteriores = new Map(gravados.map((r) => [r.id, r]));

  const comandos: D1PreparedStatement[] = [
    db
      .prepare(
        'UPDATE fontes SET ultimo_sinal_em = ?, cpu_percentual = ?, ram_percentual = ? WHERE id = ?',
      )
      .bind(
        quando,
        relatorio.servidor.cpuPercentual,
        relatorio.servidor.ramPercentual,
        fonteId,
      ),
  ];

  for (const recurso of plano.recursos) {
    if (recurso.novo) {
      comandos.push(
        db
          .prepare(
            `INSERT INTO recursos
               (id, fonte_id, tipo, nome, estado, detalhes, problema_desde, atualizado_em)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .bind(
            recurso.id,
            fonteId,
            recurso.tipo,
            recurso.nome,
            recurso.estado,
            recurso.detalhes ?? null,
            recurso.problemaDesde,
            quando,
          ),
      );
    } else {
      const anterior = anteriores.get(recurso.id);
      const mudou =
        !anterior ||
        anterior.estado !== recurso.estado ||
        anterior.problema_desde !== recurso.problemaDesde ||
        (recurso.detalhes != null && recurso.detalhes !== anterior.detalhes);

      if (!precisaGravar(mudou, anterior?.atualizado_em ?? null, agora)) {
        continue;
      }

      comandos.push(
        db
          .prepare(
            `UPDATE recursos
             SET estado = ?, detalhes = COALESCE(?, detalhes), problema_desde = ?, atualizado_em = ?
             WHERE id = ?`,
          )
          .bind(
            recurso.estado,
            recurso.detalhes ?? null,
            recurso.problemaDesde,
            quando,
            recurso.id,
          ),
      );
    }
  }

  for (const id of plano.resolver) {
    comandos.push(
      db
        .prepare(
          'UPDATE incidentes SET resolvido_em = ? WHERE id = ? AND resolvido_em IS NULL',
        )
        .bind(quando, id),
    );
  }

  for (const incidente of plano.abrir) {
    comandos.push(
      db
        .prepare(
          `INSERT INTO incidentes (id, fonte_id, recurso_id, motivo, gravidade, aberto_em)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT DO NOTHING`,
        )
        .bind(
          novoId(),
          fonteId,
          incidente.recursoId,
          incidente.motivo,
          incidente.gravidade,
          quando,
        ),
    );
  }

  await db.batch(comandos);
}
