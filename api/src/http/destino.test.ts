import { describe, expect, it } from 'vitest';
import { validarDestino } from './destino';

describe('validarDestino', () => {
  it('aceita um site HTTPS comum', () => {
    expect(validarDestino('https://ericksantana.dev.br/health')).toBeNull();
  });

  it('recusa HTTP', () => {
    expect(validarDestino('http://ericksantana.dev.br')).toBe(
      'Use um endereço HTTPS',
    );
  });

  it('recusa endereço IP', () => {
    expect(validarDestino('https://192.168.0.10')).toBe(
      'Use um nome de domínio, não um endereço IP',
    );
    expect(validarDestino('https://[::1]')).toBe(
      'Use um nome de domínio, não um endereço IP',
    );
  });

  it('recusa localhost', () => {
    expect(validarDestino('https://localhost:8787')).toBe(
      'Endereços locais não são permitidos',
    );
  });

  it('recusa usuário e senha na URL', () => {
    expect(validarDestino('https://eu:segredo@site.com.br')).toBe(
      'O endereço não pode ter usuário ou senha',
    );
  });

  it('recusa nome sem domínio', () => {
    expect(validarDestino('https://intranet')).toBe(
      'Use um domínio completo, como site.com.br',
    );
  });

  it('recusa texto que não é URL', () => {
    expect(validarDestino('meu site')).toBe('Endereço inválido');
  });
});
