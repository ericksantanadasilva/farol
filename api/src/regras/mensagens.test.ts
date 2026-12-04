import { describe, expect, it } from 'vitest';
import { montarMensagens, type Pendente } from './mensagens';

function pendente(
  tipo: Pendente['tipo'],
  motivo = 'container_parado',
  gravidade: Pendente['gravidade'] = 'critico',
): Pendente {
  return {
    tipo,
    fonteNome: 'VPS Oracle',
    recursoNome: null,
    motivo,
    gravidade,
  };
}

describe('montarMensagens', () => {
  it('não gera mensagem sem pendências', () => {
    expect(montarMensagens([])).toEqual([]);
  });

  it('descreve um alerta crítico', () => {
    expect(montarMensagens([pendente('abertura')])).toEqual([
      {
        titulo: 'Farol · alerta crítico',
        corpo: 'VPS Oracle: container parado',
      },
    ]);
  });

  it('usa o título de aviso para gravidade de aviso', () => {
    const [mensagem] = montarMensagens([
      pendente('abertura', 'disco_aviso', 'aviso'),
    ]);
    expect(mensagem.titulo).toBe('Farol · aviso');
  });

  it('resume vários alertas numa mensagem só', () => {
    const mensagens = montarMensagens([
      pendente('abertura'),
      pendente('abertura', 'sem_sinal'),
    ]);
    expect(mensagens).toEqual([
      {
        titulo: 'Farol · 2 novos alertas',
        corpo: 'Abra o app para ver os detalhes.',
      },
    ]);
  });

  it('avisa a recuperação', () => {
    expect(montarMensagens([pendente('recuperacao')])).toEqual([
      {
        titulo: 'Farol · voltou ao normal',
        corpo: 'VPS Oracle: container parado resolvido',
      },
    ]);
  });

  it('separa aberturas e recuperações', () => {
    const mensagens = montarMensagens([
      pendente('abertura'),
      pendente('recuperacao'),
    ]);
    expect(mensagens).toHaveLength(2);
  });

  it('inclui o nome do recurso quando existe', () => {
    const [mensagem] = montarMensagens([
      {
        ...pendente('abertura', 'container_parado', 'critico'),
        recursoNome: 'mc-server',
      },
    ]);
    expect(mensagem.corpo).toBe('VPS Oracle: mc-server · container parado');
  });
});
