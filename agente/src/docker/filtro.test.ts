import { describe, expect, it } from 'vitest';
import { deveIgnorar } from './filtro';
import type { ContainerDocker } from './tipos';

function criarContainer(
  labels?: Record<string, string> | null,
): ContainerDocker {
  return {
    Name: '/teste',
    State: { Status: 'running', StartedAt: '2026-11-27T10:00:00Z' },
    Config: { Labels: labels },
  };
}

describe('deveIgnorar', () => {
  it('não ignora um container sem etiquetas', () => {
    expect(deveIgnorar(criarContainer(null))).toBe(false);
  });

  it('ignora um container temporário do docker compose run', () => {
    const container = criarContainer({ 'com.docker.compose.oneoff': 'True' });
    expect(deveIgnorar(container)).toBe(true);
  });

  it('não ignora um serviço normal do compose', () => {
    const container = criarContainer({ 'com.docker.compose.oneoff': 'False' });
    expect(deveIgnorar(container)).toBe(false);
  });

  it('ignora um container marcado com farol.ignorar', () => {
    const container = criarContainer({ 'farol.ignorar': 'true' });
    expect(deveIgnorar(container)).toBe(true);
  });
});
