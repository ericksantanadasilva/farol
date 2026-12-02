import { Hono } from 'hono';
import type { AppEnv } from '../tipos';
import { autenticarAparelho } from './autenticar';

interface LinhaAparelho {
  id: string;
  nome: string;
  criado_em: string;
  ultimo_acesso_em: string;
}

export const aparelhos = new Hono<AppEnv>();

aparelhos.use('*', autenticarAparelho);

aparelhos.get('/', async (c) => {
  const atual = c.get('aparelho');
  const { results } = await c.env.DB.prepare(
    `SELECT id, nome, criado_em, ultimo_acesso_em FROM aparelhos
     WHERE revogado_em IS NULL
     ORDER BY ultimo_acesso_em DESC`,
  ).all<LinhaAparelho>();

  return c.json(
    results.map((a) => ({
      id: a.id,
      nome: a.nome,
      criadoEm: a.criado_em,
      ultimoAcessoEm: a.ultimo_acesso_em,
      atual: a.id === atual.id,
    })),
  );
});

aparelhos.delete('/:id', async (c) => {
  const resultado = await c.env.DB.prepare(
    `UPDATE aparelhos SET revogado_em = ?, token_push = NULL
     WHERE id = ? AND revogado_em IS NULL`,
  )
    .bind(new Date().toISOString(), c.req.param('id'))
    .run();

  if (resultado.meta.changes === 0) {
    return c.json({ erro: 'aparelho não encontrado' }, 404);
  }
  return c.body(null, 204);
});
