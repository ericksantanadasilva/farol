import { describe, expect, it } from 'vitest';
import { janelaDe } from './limite';

describe('janelaDe', () => {
  it('agrupa os momentos do mesmo minuto', () => {
    expect(janelaDe(new Date('2026-12-05T02:24:01Z'))).toBe('2026-12-05T02:24');
    expect(janelaDe(new Date('2026-12-05T02:24:59Z'))).toBe('2026-12-05T02:24');
  });

  it('separa minutos diferentes', () => {
    expect(janelaDe(new Date('2026-12-05T02:25:00Z'))).toBe('2026-12-05T02:25');
  });
});
