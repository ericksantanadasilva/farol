import { createMiddleware } from 'hono/factory';
import { hashToken } from '../seguranca/tokens';
import type { AppEnv, FonteAutenticada } from '../tipos';

export const autenticarAgente = createMiddleware<AppEnv>(async (c, next) => {
  const cabecalho = c.req.header('Authorization');
  const token = cabecalho?.startsWith('Bearer ') ? cabecalho.slice(7) : null;
  if (!token) {
    return c.json({ erro: 'não autorizado' }, 401);
  }

  const hash = await hashToken(token);
  const fonte = await c.env.DB.prepare(
    `SELECT id, nome FROM fontes
     WHERE hash_token_agente = ? AND tipo = 'vps' AND arquivada_em IS NULL`,
  )
    .bind(hash)
    .first<FonteAutenticada>();

  if (!fonte) {
    return c.json({ erro: 'não autorizado' }, 401);
  }

  c.set('fonte', fonte);
  await next();
});
