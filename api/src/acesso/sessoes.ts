import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { z } from 'zod';
import { textosIguais } from '../seguranca/comparar';
import { gerarId, gerarToken, hashToken } from '../seguranca/tokens';
import type { AppEnv } from '../tipos';
import { autenticarAparelho } from './autenticar';
import { limitarTentativas } from '../seguranca/limite';

const novaSessaoSchema = z.object({
  chave: z.string().min(1).max(200),
  nomeAparelho: z.string().trim().min(1).max(60),
});

export const sessoes = new Hono<AppEnv>();

sessoes.post(
  '/',
  limitarTentativas,
  bodyLimit({ maxSize: 2 * 1024 }),
  zValidator('json', novaSessaoSchema),
  async (c) => {
    const { chave, nomeAparelho } = c.req.valid('json');

    const hashChave = await hashToken(chave);
    if (!textosIguais(hashChave, c.env.HASH_CHAVE_ACESSO)) {
      return c.json({ erro: 'chave inválida' }, 401);
    }

    const token = gerarToken();
    const id = gerarId();
    const agora = new Date().toISOString();

    await c.env.DB.prepare(
      `INSERT INTO aparelhos (id, nome, hash_sessao, criado_em, ultimo_acesso_em)
       VALUES (?, ?, ?, ?, ?)`,
    )
      .bind(id, nomeAparelho, await hashToken(token), agora, agora)
      .run();

    return c.json({ aparelhoId: id, token }, 201);
  },
);

sessoes.delete('/atual', autenticarAparelho, async (c) => {
  const aparelho = c.get('aparelho');
  await c.env.DB.prepare(
    'UPDATE aparelhos SET revogado_em = ?, token_push = NULL WHERE id = ?',
  )
    .bind(new Date().toISOString(), aparelho.id)
    .run();
  return c.body(null, 204);
});
