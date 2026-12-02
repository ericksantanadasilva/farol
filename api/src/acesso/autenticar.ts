import { createMiddleware } from 'hono/factory';
import { lerBearer } from '../seguranca/bearer';
import { hashToken } from '../seguranca/tokens';
import type { AparelhoAutenticado, AppEnv } from '../tipos';

export const autenticarAparelho = createMiddleware<AppEnv>(async (c, next) => {
  const token = lerBearer(c.req.header('Authorization'));
  if (!token) {
    return c.json({ erro: 'não autorizado' }, 401);
  }

  const aparelho = await c.env.DB.prepare(
    'SELECT id, nome FROM aparelhos WHERE hash_sessao = ? AND revogado_em IS NULL',
  )
    .bind(await hashToken(token))
    .first<AparelhoAutenticado>();

  if (!aparelho) {
    return c.json({ erro: 'não autorizado' }, 401);
  }

  await c.env.DB.prepare(
    'UPDATE aparelhos SET ultimo_acesso_em = ? WHERE id = ?',
  )
    .bind(new Date().toISOString(), aparelho.id)
    .run();

  c.set('aparelho', aparelho);
  await next();
});
