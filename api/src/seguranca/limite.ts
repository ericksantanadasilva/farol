import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../tipos';

export const limitarTentativas = createMiddleware<AppEnv>(async (c, next) => {
  const ip = c.req.header('cf-connecting-ip') ?? 'desconhecido';
  const { success } = await c.env.LIMITE_LOGIN.limit({ key: ip });

  if (!success) {
    return c.json(
      { erro: 'Muitas tentativas. Espere um minuto e tente de novo.' },
      429,
    );
  }

  await next();
});
