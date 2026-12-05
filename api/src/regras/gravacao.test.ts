import { describe, expect, it } from 'vitest';
import { precisaGravar } from './gravacao';

const agora = new Date('2026-12-05T15:00:00Z');

describe('precisaGravar', () => {
  it('grava quando algo mudou', () => {
    expect(precisaGravar(true, '2026-12-05T14:59:00Z', agora)).toBe(true);
  });

  it('grava quando nunca foi gravado', () => {
    expect(precisaGravar(false, null, agora)).toBe(true);
  });

  it('não grava sem mudança antes de 10 minutos', () => {
    expect(precisaGravar(false, '2026-12-05T14:55:00Z', agora)).toBe(false);
  });

  it('grava sem mudança depois de 10 minutos', () => {
    expect(precisaGravar(false, '2026-12-05T14:50:00Z', agora)).toBe(true);
  });
});
