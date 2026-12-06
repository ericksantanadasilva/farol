import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';
import { autenticarAparelho } from '../acesso/autenticar';
import type { AppEnv } from '../tipos';

export const recursos = new Hono<AppEnv>();

recursos.use('*', autenticarAparelho);

recursos.patch(
  '/:id',
  zValidator('json', z.object({ arquivado: z.boolean() })),
  async (c) => {
    const id = c.req.param('id');
    const { arquivado } = c.req.valid('json');
    const quando = new Date().toISOString();
    const db = c.env.DB;

    if (arquivado) {
      const [resultado] = await db.batch([
        db
          .prepare(
            'UPDATE recursos SET arquivado_em = ? WHERE id = ? AND arquivado_em IS NULL',
          )
          .bind(quando, id),
        db
          .prepare(
            `UPDATE incidentes SET resolvido_em = ?, recuperacao_notificada_em = ?
             WHERE recurso_id = ? AND resolvido_em IS NULL`,
          )
          .bind(quando, quando, id),
      ]);
      if (resultado.meta.changes === 0) {
        return c.json({ erro: 'recurso não encontrado ou já arquivado' }, 404);
      }
      return c.body(null, 204);
    }

    const resultado = await db
      .prepare(
        `UPDATE recursos
         SET arquivado_em = NULL, problema_desde = NULL, falhas_seguidas = 0, sucessos_seguidos = 0
         WHERE id = ? AND arquivado_em IS NOT NULL`,
      )
      .bind(id)
      .run();
    if (resultado.meta.changes === 0) {
      return c.json({ erro: 'recurso não encontrado ou já ativo' }, 404);
    }
    return c.body(null, 204);
  },
);

recursos.delete('/:id', async (c) => {
  const id = c.req.param('id');
  const db = c.env.DB;

  const recurso = await db
    .prepare(
      'SELECT nome FROM recursos WHERE id = ? AND arquivado_em IS NOT NULL',
    )
    .bind(id)
    .first<{ nome: string }>();

  if (!recurso) {
    return c.json({ erro: 'recurso não encontrado ou não arquivado' }, 404);
  }

  await db.batch([
    db
      .prepare(
        'UPDATE incidentes SET recurso_nome = ?, recurso_id = NULL WHERE recurso_id = ?',
      )
      .bind(recurso.nome, id),
    db
      .prepare('DELETE FROM recursos WHERE id = ? AND arquivado_em IS NOT NULL')
      .bind(id),
  ]);

  return c.body(null, 204);
});
