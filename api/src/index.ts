import { Hono } from 'hono';
import { autenticarAgente } from './agente/autenticar';
import type { AppEnv } from './tipos';
import { bodyLimit } from 'hono/body-limit';
import { zValidator } from '@hono/zod-validator';
import { relatorioSchema } from './agente/contrato';

const app = new Hono<AppEnv>();

app.get('/health', (c) => {
  return c.json({ status: 'ok' });
});

app.post(
  '/agente/relatorios',
  autenticarAgente,
  bodyLimit({ maxSize: 100 * 1024 }),
  zValidator('json', relatorioSchema),
  (c) => {
    const fonte = c.get('fonte');
    const relatorio = c.req.valid('json');
    console.log(
      `Relatório de ${fonte.nome}: ${relatorio.containers.length} containers`,
    );
    return c.body(null, 204);
  },
);

export default app;
