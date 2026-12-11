import type { Sessao } from '../sessao';
import {
  ajustesDemo,
  aparelhosDemo,
  detalheDemo,
  historicoDemo,
  resumoDemo,
} from './dados';

export const API_DEMO = 'demo';

export function ehDemo(sessao: Sessao): boolean {
  return sessao.apiUrl === API_DEMO;
}

export function buscarDemo(caminho: string): unknown {
  const [rota] = caminho.split('?');

  if (rota === '/status') {
    return resumoDemo();
  }
  if (rota === '/incidentes') {
    return historicoDemo();
  }
  if (rota === '/aparelhos') {
    return aparelhosDemo();
  }
  if (rota === '/ajustes') {
    return ajustesDemo();
  }
  if (rota.startsWith('/fontes/')) {
    return detalheDemo(rota.slice('/fontes/'.length));
  }
  return null;
}
