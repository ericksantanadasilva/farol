import { describe, expect, it } from 'vitest';
import { avaliarDisco } from './disco';

const limites = { aviso: 80, critico: 90 };

describe('avaliarDisco', () => {
  it('fica ok abaixo do aviso', () => {
    expect(avaliarDisco(50, [], limites)).toEqual({
      estado: 'ok',
      abrir: [],
      resolver: [],
    });
  });

  it('abre o aviso ao passar de 80%', () => {
    expect(avaliarDisco(82, [], limites)).toEqual({
      estado: 'aviso',
      abrir: ['disco_aviso'],
      resolver: [],
    });
  });

  it('mantém o aviso aberto sem abrir de novo', () => {
    expect(avaliarDisco(82, ['disco_aviso'], limites)).toEqual({
      estado: 'aviso',
      abrir: [],
      resolver: [],
    });
  });

  it('mantém o aviso dentro da margem de recuperação', () => {
    expect(avaliarDisco(78, ['disco_aviso'], limites).estado).toBe('aviso');
  });

  it('resolve o aviso abaixo de 75%', () => {
    expect(avaliarDisco(74, ['disco_aviso'], limites)).toEqual({
      estado: 'ok',
      abrir: [],
      resolver: ['disco_aviso'],
    });
  });

  it('abre o crítico ao passar de 90%', () => {
    expect(avaliarDisco(91, ['disco_aviso'], limites)).toEqual({
      estado: 'critico',
      abrir: ['disco_critico'],
      resolver: [],
    });
  });

  it('resolve só o crítico entre 75% e 85%', () => {
    expect(avaliarDisco(84, ['disco_aviso', 'disco_critico'], limites)).toEqual(
      {
        estado: 'aviso',
        abrir: [],
        resolver: ['disco_critico'],
      },
    );
  });

  it('abre os dois níveis num salto direto', () => {
    expect(avaliarDisco(95, [], limites).abrir).toEqual([
      'disco_aviso',
      'disco_critico',
    ]);
  });

  it('fica sem informação quando a leitura falhou', () => {
    expect(avaliarDisco(null, ['disco_aviso'], limites)).toEqual({
      estado: 'sem_informacao',
      abrir: [],
      resolver: [],
    });
  });
});
