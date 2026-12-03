import { Hono } from 'hono';
import { autenticarAparelho } from '../acesso/autenticar';
import type { AppEnv } from '../tipos';
import { montarResumo, type LinhaFonte } from './resumo';

export const status = new Hono<AppEnv>();

status.use('*', autenticarAparelho);

status.get('/', async (c) => {
  const { results } = await c.env.DB.prepare(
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
  ).all<LinhaFonte>();

  return c.json(montarResumo(results, new Date()));
});
