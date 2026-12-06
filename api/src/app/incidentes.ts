import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';
import { autenticarAparelho } from '../acesso/autenticar';
import type { AppEnv } from '../tipos';
import { paginar } from './paginar';

interface LinhaHistorico {
  id: string;
  motivo: string;
  gravidade: string;
  aberto_em: string;
  resolvido_em: string | null;
  fonte_id: string;
  fonte_nome: string;
  recurso_nome: string | null;
}

const consultaSchema = z
  .object({
    fonteId: z.string().min(1).optional(),
    antesEm: z.iso.datetime().optional(),
    antesId: z.string().min(1).optional(),
    limite: z.coerce.number().int().min(1).max(100).default(30),
  })
  .refine((c) => (c.antesEm === undefined) === (c.antesId === undefined), {
    message: 'antesEm e antesId vão juntos',
  });

export const incidentes = new Hono<AppEnv>();

incidentes.use('*', autenticarAparelho);

incidentes.get('/', zValidator('query', consultaSchema), async (c) => {
  const { fonteId, antesEm, antesId, limite } = c.req.valid('query');

  const { results } = await c.env.DB.prepare(
    `SELECT i.id, i.motivo, i.gravidade, i.aberto_em, i.resolvido_em,
       f.id AS fonte_id, f.nome AS fonte_nome,
       COALESCE(r.nome, i.recurso_nome) AS recurso_nome
     FROM incidentes i
     JOIN fontes f ON f.id = i.fonte_id
     LEFT JOIN recursos r ON r.id = i.recurso_id
     WHERE (?1 IS NULL OR i.fonte_id = ?1)
       AND (?2 IS NULL OR i.aberto_em < ?2 OR (i.aberto_em = ?2 AND i.id < ?3))
     ORDER BY i.aberto_em DESC, i.id DESC
     LIMIT ?4`,
  )
    .bind(fonteId ?? null, antesEm ?? null, antesId ?? null, limite + 1)
    .all<LinhaHistorico>();

  const { itens, proximo } = paginar(
    results.map((linha) => ({
      id: linha.id,
      motivo: linha.motivo,
      gravidade: linha.gravidade,
      abertoEm: linha.aberto_em,
      resolvidoEm: linha.resolvido_em,
      fonte: { id: linha.fonte_id, nome: linha.fonte_nome },
      recursoNome: linha.recurso_nome,
    })),
    limite,
  );

  return c.json({ incidentes: itens, proximo });
});
