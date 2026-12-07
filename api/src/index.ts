import { Hono } from 'hono';
import { autenticarAgente } from './agente/autenticar';
import type { AppEnv } from './tipos';
import { bodyLimit } from 'hono/body-limit';
import { zValidator } from '@hono/zod-validator';
import { relatorioSchema } from './agente/contrato';
import { aplicarPlano, carregarEstado } from './agente/repositorio';
import { processarRelatorio } from './regras/processar';
import { gerarId } from './seguranca/tokens';
import { verificarSinais } from './agendado/sinal';
import { sessoes } from './acesso/sessoes';
import { aparelhos } from './acesso/aparelhos';
import { notificar } from './agendado/notificar';
import { verificarSites } from './agendado/sites';
import { status } from './app/status';
import { fontes } from './app/fontes';
import { incidentes } from './app/incidentes';
import { ajustes } from './app/ajustes';
import { recursos } from './app/recursos';
import { limparHistorico } from './agendado/limpar';
import { avisarVigia } from './agendado/vigia';

const app = new Hono<AppEnv>();

app.get('/health', (c) => {
  return c.json({ status: 'ok' });
});

app.route('/sessoes', sessoes);

app.route('/aparelhos', aparelhos);

app.route('/status', status);

app.route('/fontes', fontes);

app.route('/incidentes', incidentes);

app.route('/recursos', recursos);

app.route('/ajustes', ajustes);

app.post(
  '/agente/relatorios',
  autenticarAgente,
  bodyLimit({ maxSize: 100 * 1024 }),
  zValidator('json', relatorioSchema),
  async (c) => {
    const fonte = c.get('fonte');
    const relatorio = c.req.valid('json');
    const agora = new Date();

    const estado = await carregarEstado(c.env.DB, fonte.id);
    const plano = processarRelatorio(estado, relatorio, agora, gerarId);
    await aplicarPlano(c.env.DB, fonte.id, relatorio, plano, agora, gerarId);

    console.log(
      `${fonte.nome}: ${plano.recursos.length} recursos, ` +
        `${plano.abrir.length} incidentes abertos, ${plano.resolver.length} resolvidos`,
    );
    return c.body(null, 204);
  },
);

export default {
  fetch: app.fetch,
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(
      (async () => {
        const agora = new Date();
        try {
          await verificarSinais(env.DB, agora, gerarId);
          await verificarSites(env.DB, agora, gerarId);
          await notificar(env.DB, agora, env.EXPO_ACCESS_TOKEN);
          await limparHistorico(env.DB, agora);
          await avisarVigia(env.HEALTHCHECK_URL);
        } catch (erro) {
          await avisarVigia(env.HEALTHCHECK_URL, true);
          throw erro;
        }
      })(),
    );
  },
} satisfies ExportedHandler<Env>;
