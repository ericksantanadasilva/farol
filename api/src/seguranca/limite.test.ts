import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import type { AppEnv } from '../tipos';
import { limitarTentativas } from './limite';

function criarApp() {
  const app = new Hono<AppEnv>();
  app.post('/', limitarTentativas, (c) => c.text('ok'));
  return app;
}

function envCom(liberado: boolean) {
  return {
    LIMITE_LOGIN: { limit: async () => ({ success: liberado }) },
  } as unknown as Env;
}

describe('limitarTentativas', () => {
  it('deixa passar quando o limite não foi atingido', async () => {
    const resposta = await criarApp().request(
      '/',
      { method: 'POST' },
      envCom(true),
    );
    expect(resposta.status).toBe(200);
  });

  it('responde 429 quando o limite foi atingido', async () => {
    const resposta = await criarApp().request(
      '/',
      { method: 'POST' },
      envCom(false),
    );
    expect(resposta.status).toBe(429);
  });
});
