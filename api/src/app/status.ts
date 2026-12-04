import { Hono } from 'hono';
import { autenticarAparelho } from '../acesso/autenticar';
import type { AppEnv } from '../tipos';
import { montarResumo, type LinhaFonte } from './resumo';

interface LinhaAlerta {
  id: string;
  motivo: string;
  gravidade: 'aviso' | 'critico';
  aberto_em: string;
  fonte_id: string;
  fonte_nome: string;
  recurso_nome: string | null;
}

export const status = new Hono<AppEnv>();

status.use('*', autenticarAparelho);

status.get('/', async (c) => {
  const db = c.env.DB;

  const [fontes, alertas, ultimo] = await Promise.all([
    db
      .prepare(
        `SELECT f.id, f.nome, f.tipo, f.ambiente, f.ultimo_sinal_em,
           f.cpu_percentual, f.ram_percentual, f.manutencao_ate,
           (SELECT json_extract(r.detalhes, '$.percentual') FROM recursos r
            WHERE r.fonte_id = f.id AND r.tipo = 'disco' AND r.nome = 'raiz') AS disco_percentual,
           (SELECT COUNT(*) FROM recursos r
            WHERE r.fonte_id = f.id AND r.arquivado_em IS NULL) AS total,
           (SELECT COUNT(*) FROM recursos r
            WHERE r.fonte_id = f.id AND r.arquivado_em IS NULL AND r.estado = 'ok') AS ok,
           (SELECT COUNT(*) FROM incidentes i
            WHERE i.fonte_id = f.id AND i.resolvido_em IS NULL) AS incidentes_abertos
         FROM fontes f
         WHERE f.arquivada_em IS NULL
         ORDER BY f.nome`,
      )
      .all<LinhaFonte>(),
    db
      .prepare(
        `SELECT i.id, i.motivo, i.gravidade, i.aberto_em,
           f.id AS fonte_id, f.nome AS fonte_nome, r.nome AS recurso_nome
         FROM incidentes i
         JOIN fontes f ON f.id = i.fonte_id
         LEFT JOIN recursos r ON r.id = i.recurso_id
         WHERE i.resolvido_em IS NULL AND f.arquivada_em IS NULL
         ORDER BY i.gravidade = 'critico' DESC, i.aberto_em
         LIMIT 20`,
      )
      .all<LinhaAlerta>(),
    db
      .prepare('SELECT MAX(resolvido_em) AS em FROM incidentes')
      .first<{ em: string | null }>(),
  ]);

  return c.json({
    ...montarResumo(fontes.results, new Date()),
    alertas: alertas.results.map((a) => ({
      id: a.id,
      motivo: a.motivo,
      gravidade: a.gravidade,
      abertoEm: a.aberto_em,
      fonte: { id: a.fonte_id, nome: a.fonte_nome },
      recursoNome: a.recurso_nome,
    })),
    ultimoAlertaResolvidoEm: ultimo?.em ?? null,
  });
});
