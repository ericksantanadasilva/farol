import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';
import { autenticarAparelho } from '../acesso/autenticar';
import type { AppEnv } from '../tipos';

interface LinhaAjustes {
  disco_aviso: number;
  disco_critico: number;
}

const ajustesSchema = z
  .object({
    discoAviso: z.number().int().min(50).max(98),
    discoCritico: z.number().int().min(51).max(99),
  })
  .refine((a) => a.discoAviso < a.discoCritico, {
    message: 'O aviso precisa ser menor que o crítico',
  });

export const ajustes = new Hono<AppEnv>();

ajustes.use('*', autenticarAparelho);

ajustes.get('/', async (c) => {
  const linha = await c.env.DB.prepare(
    'SELECT disco_aviso, disco_critico FROM ajustes WHERE id = 1',
  ).first<LinhaAjustes>();

  if (!linha) {
    return c.json({ erro: 'ajustes não encontrados' }, 500);
  }
  return c.json({
    discoAviso: linha.disco_aviso,
    discoCritico: linha.disco_critico,
  });
});

ajustes.patch('/', zValidator('json', ajustesSchema), async (c) => {
  const { discoAviso, discoCritico } = c.req.valid('json');
  await c.env.DB.prepare(
    'UPDATE ajustes SET disco_aviso = ?, disco_critico = ? WHERE id = 1',
  )
    .bind(discoAviso, discoCritico)
    .run();
  return c.body(null, 204);
});
