import { describe, expect, it } from 'vitest';
import { lerConfig } from './config';

describe('lerConfig', () => {
  it('usa os dados de exemplo quando ligado explicitamente', () => {
    const config = lerConfig({ FAROL_USAR_EXEMPLO: 'true' });
    expect(config.fonteContainers).toEqual({ tipo: 'exemplo' });
  });

  it('usa o Docker e remove a barra final da URL', () => {
    const config = lerConfig({ FAROL_DOCKER_URL: 'http://proxy:2375/' });
    expect(config.fonteContainers).toEqual({
      tipo: 'docker',
      url: 'http://proxy:2375',
    });
  });

  it('recusa iniciar sem Docker nem modo de exemplo', () => {
    expect(() => lerConfig({})).toThrow(
      'Defina FAROL_DOCKER_URL ou FAROL_USAR_EXEMPLO=true',
    );
  });

  it('recusa uma URL inválida', () => {
    expect(() =>
      lerConfig({ FAROL_DOCKER_URL: 'proxy sem protocolo' }),
    ).toThrow('FAROL_DOCKER_URL inválida');
  });

  it('usa a raiz como disco padrão', () => {
    const config = lerConfig({ FAROL_USAR_EXEMPLO: 'true' });
    expect(config.caminhoDisco).toBe('/');
  });

  it('usa 60 segundos como intervalo padrão', () => {
    const config = lerConfig({ FAROL_USAR_EXEMPLO: 'true' });
    expect(config.intervaloMs).toBe(60_000);
  });

  it('aceita um intervalo configurado', () => {
    const config = lerConfig({
      FAROL_USAR_EXEMPLO: 'true',
      FAROL_INTERVALO_SEGUNDOS: '10',
    });
    expect(config.intervaloMs).toBe(10_000);
  });

  it('recusa um intervalo inválido ou curto demais', () => {
    expect(() =>
      lerConfig({
        FAROL_USAR_EXEMPLO: 'true',
        FAROL_INTERVALO_SEGUNDOS: 'abc',
      }),
    ).toThrow('FAROL_INTERVALO_SEGUNDOS inválido: abc');
    expect(() =>
      lerConfig({ FAROL_USAR_EXEMPLO: 'true', FAROL_INTERVALO_SEGUNDOS: '2' }),
    ).toThrow('FAROL_INTERVALO_SEGUNDOS inválido: 2');
  });
});
