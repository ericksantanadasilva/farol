import { describe, expect, it } from 'vitest';
import { lerConfig } from './config';

const base = {
  FAROL_API_URL: 'https://api.exemplo.com',
  FAROL_API_TOKEN: 'token-de-teste',
};

describe('lerConfig', () => {
  it('usa os dados de exemplo quando ligado explicitamente', () => {
    const config = lerConfig({ ...base, FAROL_USAR_EXEMPLO: 'true' });
    expect(config.fonteContainers).toEqual({ tipo: 'exemplo' });
  });

  it('usa o Docker e remove a barra final da URL', () => {
    const config = lerConfig({
      ...base,
      FAROL_DOCKER_URL: 'http://proxy:2375/',
    });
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
    const config = lerConfig({ ...base, FAROL_USAR_EXEMPLO: 'true' });
    expect(config.caminhoDisco).toBe('/');
  });

  it('usa 60 segundos como intervalo padrão', () => {
    const config = lerConfig({ ...base, FAROL_USAR_EXEMPLO: 'true' });
    expect(config.intervaloMs).toBe(60_000);
  });

  it('aceita um intervalo configurado', () => {
    const config = lerConfig({
      ...base,
      FAROL_USAR_EXEMPLO: 'true',
      FAROL_INTERVALO_SEGUNDOS: '10',
    });
    expect(config.intervaloMs).toBe(10_000);
  });

  it('recusa um intervalo inválido ou curto demais', () => {
    expect(() =>
      lerConfig({
        ...base,
        FAROL_USAR_EXEMPLO: 'true',
        FAROL_INTERVALO_SEGUNDOS: 'abc',
      }),
    ).toThrow('FAROL_INTERVALO_SEGUNDOS inválido: abc');
    expect(() =>
      lerConfig({
        ...base,
        FAROL_USAR_EXEMPLO: 'true',
        FAROL_INTERVALO_SEGUNDOS: '2',
      }),
    ).toThrow('FAROL_INTERVALO_SEGUNDOS inválido: 2');
  });

  it('lê o destino e remove a barra final', () => {
    const config = lerConfig({
      ...base,
      FAROL_USAR_EXEMPLO: 'true',
      FAROL_API_URL: 'https://api.exemplo.com/',
    });
    expect(config.destino).toEqual({
      url: 'https://api.exemplo.com',
      token: 'token-de-teste',
    });
  });

  it('recusa iniciar sem o token da API', () => {
    expect(() =>
      lerConfig({
        FAROL_USAR_EXEMPLO: 'true',
        FAROL_API_URL: 'https://api.exemplo.com',
      }),
    ).toThrow('Defina FAROL_API_URL e FAROL_API_TOKEN');
  });

  it('recusa API sem HTTPS fora do localhost', () => {
    expect(() =>
      lerConfig({
        ...base,
        FAROL_USAR_EXEMPLO: 'true',
        FAROL_API_URL: 'http://api.exemplo.com',
      }),
    ).toThrow('FAROL_API_URL precisa usar HTTPS');
  });

  it('aceita HTTP no localhost', () => {
    const config = lerConfig({
      ...base,
      FAROL_USAR_EXEMPLO: 'true',
      FAROL_API_URL: 'http://localhost:8787',
    });
    expect(config.destino.url).toBe('http://localhost:8787');
  });
});
