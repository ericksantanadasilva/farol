import { describe, expect, it } from 'vitest';
import { lerBearer } from './bearer';

describe('lerBearer', () => {
  it('extrai o token do cabeçalho', () => {
    expect(lerBearer('Bearer abc123')).toBe('abc123');
  });

  it('devolve null sem cabeçalho', () => {
    expect(lerBearer(undefined)).toBeNull();
  });

  it('devolve null com outro tipo de autenticação', () => {
    expect(lerBearer('Basic abc123')).toBeNull();
  });

  it('devolve null com o Bearer vazio', () => {
    expect(lerBearer('Bearer ')).toBeNull();
  });
});
