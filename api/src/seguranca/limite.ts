import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../tipos';

export const LIMITE_POR_MINUTO = 5;

export function janelaDe(momento: Date): string {
  return momento.toISOString().slice(0, 16);
}

export async function registrarTentativa(
  db: D1Database,
  ip: string,
  agora: Date,
): Promise<boolean> {
  const janela = janelaDe(agora);

  const atual = await db
    .prepare('SELECT total FROM tentativas_login WHERE ip = ? AND janela = ?')
    .bind(ip, janela)
    .first<{ total: number }>();

  if (atual && atual.total >= LIMITE_POR_MINUTO) {
    return false;
  }

  await db
    .prepare(
      `INSERT INTO tentativas_login (ip, janela, total) VALUES (?, ?, 1)
       ON CONFLICT (ip, janela) DO UPDATE SET total = total + 1`,
    )
    .bind(ip, janela)
    .run();

  return true;
}

export const limitarTentativas = createMiddleware<AppEnv>(async (c, next) => {
  const ip = c.req.header('cf-connecting-ip') ?? 'desconhecido';
  const liberado = await registrarTentativa(c.env.DB, ip, new Date());

  if (!liberado) {
    return c.json(
      { erro: 'Muitas tentativas. Espere um minuto e tente de novo.' },
      429,
    );
  }

  await next();
});
