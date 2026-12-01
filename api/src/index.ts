import { Hono } from 'hono';
import { autenticarAgente } from './agente/autenticar';
import type { AppEnv } from './tipos';

const app = new Hono<AppEnv>();

app.get('/health', (c) => {
  return c.json({ status: 'ok' });
});

app.post('/agente/relatorios', autenticarAgente, (c) => {
  const fonte = c.get('fonte');
  console.log(`Relatório recebido de ${fonte.nome}`);
  return c.body(null, 204);
});

export default app;
