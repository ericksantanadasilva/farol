import { enviarPushes } from '../push/expo';
import { montarMensagens, type Pendente } from '../regras/mensagens';

interface LinhaPendente {
  id: string;
  tipo: Pendente['tipo'];
  fonte_nome: string;
  motivo: string;
  gravidade: Pendente['gravidade'];
  em_manutencao: number;
  recurso_nome: string | null;
}

interface LinhaAparelho {
  token_push: string;
}

export async function notificar(
  db: D1Database,
  agora: Date,
  tokenExpo: string,
): Promise<void> {
  const quando = agora.toISOString();

  const [pendentes, aparelhos] = await Promise.all([
    db
      .prepare(
        `SELECT i.id, i.motivo, i.gravidade, f.nome AS fonte_nome,
           r.nome AS recurso_nome,
           CASE WHEN i.resolvido_em IS NULL THEN 'abertura' ELSE 'recuperacao' END AS tipo,
           (f.manutencao_ate IS NOT NULL AND f.manutencao_ate > ?) AS em_manutencao
         FROM incidentes i
         JOIN fontes f ON f.id = i.fonte_id
         LEFT JOIN recursos r ON r.id = i.recurso_id
         WHERE (i.resolvido_em IS NULL AND i.notificado_em IS NULL)
            OR (i.resolvido_em IS NOT NULL AND i.notificado_em IS NOT NULL
                AND i.recuperacao_notificada_em IS NULL)`,
      )
      .bind(quando)
      .all<LinhaPendente>(),
    db
      .prepare(
        `SELECT token_push FROM aparelhos
         WHERE revogado_em IS NULL AND token_push IS NOT NULL`,
      )
      .all<LinhaAparelho>(),
  ]);

  if (pendentes.results.length === 0) {
    return;
  }

  const mensagens = montarMensagens(
    pendentes.results
      .filter((p) => p.em_manutencao !== 1)
      .map((p) => ({
        tipo: p.tipo,
        fonteNome: p.fonte_nome,
        recursoNome: p.recurso_nome,
        motivo: p.motivo,
        gravidade: p.gravidade,
      })),
  );

  const envios = aparelhos.results.flatMap((aparelho) =>
    mensagens.map((mensagem) => ({ token: aparelho.token_push, mensagem })),
  );

  const invalidos =
    envios.length > 0 ? await enviarPushes(envios, tokenExpo) : [];

  const comandos = pendentes.results.map((p) =>
    p.tipo === 'abertura'
      ? db
          .prepare('UPDATE incidentes SET notificado_em = ? WHERE id = ?')
          .bind(quando, p.id)
      : db
          .prepare(
            'UPDATE incidentes SET recuperacao_notificada_em = ? WHERE id = ?',
          )
          .bind(quando, p.id),
  );
  for (const token of new Set(invalidos)) {
    comandos.push(
      db
        .prepare('UPDATE aparelhos SET token_push = NULL WHERE token_push = ?')
        .bind(token),
    );
  }

  await db.batch(comandos);
  console.log(
    `Notificações: ${pendentes.results.length} pendências, ${envios.length} pushes`,
  );
}
