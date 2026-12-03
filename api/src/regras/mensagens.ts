export interface Pendente {
  tipo: 'abertura' | 'recuperacao';
  fonteNome: string;
  motivo: string;
  gravidade: 'aviso' | 'critico';
}

export interface Mensagem {
  titulo: string;
  corpo: string;
}

const DESCRICOES: Record<string, string> = {
  container_parado: 'container parado',
  container_unhealthy: 'container com falha no healthcheck',
  container_ausente: 'container sumiu',
  disco_aviso: 'disco acima do limite de aviso',
  disco_critico: 'disco acima do limite crítico',
  sem_sinal: 'VPS sem sinal',
  http_falha: 'site sem resposta',
};

function descrever(motivo: string): string {
  return DESCRICOES[motivo] ?? 'problema detectado';
}

export function montarMensagens(pendentes: Pendente[]): Mensagem[] {
  const aberturas = pendentes.filter((p) => p.tipo === 'abertura');
  const recuperacoes = pendentes.filter((p) => p.tipo === 'recuperacao');
  const mensagens: Mensagem[] = [];

  if (aberturas.length === 1) {
    const [alerta] = aberturas;
    mensagens.push({
      titulo:
        alerta.gravidade === 'critico'
          ? 'Farol · alerta crítico'
          : 'Farol · aviso',
      corpo: `${alerta.fonteNome}: ${descrever(alerta.motivo)}`,
    });
  } else if (aberturas.length > 1) {
    mensagens.push({
      titulo: `Farol · ${aberturas.length} novos alertas`,
      corpo: 'Abra o app para ver os detalhes.',
    });
  }

  if (recuperacoes.length === 1) {
    const [recuperado] = recuperacoes;
    mensagens.push({
      titulo: 'Farol · voltou ao normal',
      corpo: `${recuperado.fonteNome}: ${descrever(recuperado.motivo)} resolvido`,
    });
  } else if (recuperacoes.length > 1) {
    mensagens.push({
      titulo: `Farol · ${recuperacoes.length} alertas resolvidos`,
      corpo: 'Abra o app para ver os detalhes.',
    });
  }

  return mensagens;
}
