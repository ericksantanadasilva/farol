import type {
  Ajustes,
  AlertaAberto,
  Aparelho,
  DetalheFonte,
  EstadoRecurso,
  PaginaIncidentes,
  RecursoDetalhe,
  Resumo,
} from '../tipos';

function haMinutos(minutos: number): string {
  return new Date(Date.now() - minutos * 60_000).toISOString();
}

function container(
  id: string,
  nome: string,
  estadoDocker = 'running',
  saude?: string,
  estado: EstadoRecurso = 'ok',
  problemaHaMinutos?: number,
): RecursoDetalhe {
  return {
    id,
    tipo: 'container',
    nome,
    estado,
    detalhes: saude ? { estadoDocker, saude } : { estadoDocker },
    problemaDesde:
      problemaHaMinutos === undefined ? null : haMinutos(problemaHaMinutos),
    atualizadoEm: haMinutos(1),
    arquivado: false,
  };
}

function disco(
  id: string,
  percentual: number,
  estado: EstadoRecurso = 'ok',
): RecursoDetalhe {
  return {
    id,
    tipo: 'disco',
    nome: 'raiz',
    estado,
    detalhes: { percentual },
    problemaDesde: estado === 'ok' ? null : haMinutos(40),
    atualizadoEm: haMinutos(1),
    arquivado: false,
  };
}

function site(id: string, status: number, tempoMs: number): RecursoDetalhe {
  return {
    id,
    tipo: 'url',
    nome: 'principal',
    estado: 'ok',
    detalhes: { status, tempoMs },
    problemaDesde: null,
    atualizadoEm: haMinutos(1),
    arquivado: false,
  };
}

function fontesDemo(): DetalheFonte[] {
  const base = {
    manutencaoAte: null,
    emManutencao: false,
    criadaEm: haMinutos(43200),
  };
  return [
    {
      fonte: {
        ...base,
        id: 'demo-vps-clientes',
        nome: 'VPS Clientes',
        tipo: 'vps',
        ambiente: 'producao',
        url: null,
        ultimoSinalEm: haMinutos(0.5),
        cpuPercentual: 37,
        ramPercentual: 62,
      },
      recursos: [
        container(
          'demo-c1',
          'api-pagamentos',
          'exited',
          undefined,
          'critico',
          12,
        ),
        container('demo-c2', 'loja-web'),
        container('demo-c3', 'loja-api', 'running', 'healthy'),
        container('demo-c4', 'postgres', 'running', 'healthy'),
        container('demo-c5', 'redis'),
        disco('demo-d1', 58),
      ],
      incidentesAbertos: [
        {
          id: 'demo-i1',
          recursoId: 'demo-c1',
          motivo: 'container_parado',
          gravidade: 'critico',
          abertoEm: haMinutos(9),
        },
      ],
    },
    {
      fonte: {
        ...base,
        id: 'demo-vps-lab',
        nome: 'VPS Laboratório',
        tipo: 'vps',
        ambiente: 'laboratorio',
        url: null,
        ultimoSinalEm: haMinutos(0.3),
        cpuPercentual: 8,
        ramPercentual: 41,
      },
      recursos: [
        disco('demo-d2', 84, 'aviso'),
        container('demo-c6', 'n8n'),
        container('demo-c7', 'code-server'),
        container('demo-c8', 'jogos-servidor'),
      ],
      incidentesAbertos: [
        {
          id: 'demo-i2',
          recursoId: 'demo-d2',
          motivo: 'disco_aviso',
          gravidade: 'aviso',
          abertoEm: haMinutos(35),
        },
      ],
    },
    {
      fonte: {
        ...base,
        id: 'demo-site-loja',
        nome: 'Loja online',
        tipo: 'http',
        ambiente: 'producao',
        url: 'https://loja.exemplo.com.br',
        ultimoSinalEm: haMinutos(1),
        cpuPercentual: null,
        ramPercentual: null,
      },
      recursos: [site('demo-s1', 200, 182)],
      incidentesAbertos: [],
    },
    {
      fonte: {
        ...base,
        id: 'demo-site-blog',
        nome: 'Blog',
        tipo: 'http',
        ambiente: 'laboratorio',
        url: 'https://blog.exemplo.com.br',
        ultimoSinalEm: haMinutos(1),
        cpuPercentual: null,
        ramPercentual: null,
      },
      recursos: [site('demo-s2', 200, 96)],
      incidentesAbertos: [],
    },
  ];
}

export function detalheDemo(id: string): DetalheFonte | null {
  return fontesDemo().find((f) => f.fonte.id === id) ?? null;
}

export function resumoDemo(): Resumo {
  const fontes = fontesDemo();

  const alertas: AlertaAberto[] = fontes.flatMap((f) =>
    f.incidentesAbertos.map((i) => ({
      id: i.id,
      motivo: i.motivo,
      gravidade: i.gravidade,
      abertoEm: i.abertoEm,
      fonte: { id: f.fonte.id, nome: f.fonte.nome },
      recursoNome: f.recursos.find((r) => r.id === i.recursoId)?.nome ?? null,
    })),
  );
  alertas.sort((a, b) =>
    a.gravidade === b.gravidade
      ? a.abertoEm.localeCompare(b.abertoEm)
      : a.gravidade === 'critico'
        ? -1
        : 1,
  );

  return {
    verificadoEm: new Date().toISOString(),
    incidentesAbertos: alertas.length,
    fontes: fontes.map(({ fonte, recursos, incidentesAbertos }) => {
      const raiz = recursos.find((r) => r.tipo === 'disco');
      const percentual = (raiz?.detalhes as { percentual?: number } | undefined)
        ?.percentual;
      return {
        id: fonte.id,
        nome: fonte.nome,
        tipo: fonte.tipo,
        ambiente: fonte.ambiente,
        ultimoSinalEm: fonte.ultimoSinalEm,
        aguardandoSinal: false,
        emManutencao: false,
        metricas:
          fonte.tipo === 'vps'
            ? {
                cpuPercentual: fonte.cpuPercentual,
                ramPercentual: fonte.ramPercentual,
                discoPercentual: percentual ?? null,
              }
            : null,
        recursos: {
          total: recursos.length,
          ok: recursos.filter((r) => r.estado === 'ok').length,
        },
        incidentesAbertos: incidentesAbertos.length,
      };
    }),
    alertas,
    ultimoAlertaResolvidoEm: haMinutos(1560),
  };
}

export function historicoDemo(): PaginaIncidentes {
  return {
    incidentes: [
      {
        id: 'demo-i1',
        motivo: 'container_parado',
        gravidade: 'critico',
        abertoEm: haMinutos(9),
        resolvidoEm: null,
        fonte: { id: 'demo-vps-clientes', nome: 'VPS Clientes' },
        recursoNome: 'api-pagamentos',
      },
      {
        id: 'demo-i2',
        motivo: 'disco_aviso',
        gravidade: 'aviso',
        abertoEm: haMinutos(35),
        resolvidoEm: null,
        fonte: { id: 'demo-vps-lab', nome: 'VPS Laboratório' },
        recursoNome: 'raiz',
      },
      {
        id: 'demo-i3',
        motivo: 'http_falha',
        gravidade: 'critico',
        abertoEm: haMinutos(1572),
        resolvidoEm: haMinutos(1560),
        fonte: { id: 'demo-site-loja', nome: 'Loja online' },
        recursoNome: 'principal',
      },
      {
        id: 'demo-i4',
        motivo: 'sem_sinal',
        gravidade: 'critico',
        abertoEm: haMinutos(4350),
        resolvidoEm: haMinutos(4330),
        fonte: { id: 'demo-vps-lab', nome: 'VPS Laboratório' },
        recursoNome: null,
      },
      {
        id: 'demo-i5',
        motivo: 'container_unhealthy',
        gravidade: 'critico',
        abertoEm: haMinutos(7300),
        resolvidoEm: haMinutos(7290),
        fonte: { id: 'demo-vps-clientes', nome: 'VPS Clientes' },
        recursoNome: 'loja-api',
      },
    ],
    proximo: null,
  };
}

export function aparelhosDemo(): Aparelho[] {
  return [
    {
      id: 'demo-aparelho',
      nome: 'Este aparelho',
      criadoEm: haMinutos(5),
      ultimoAcessoEm: haMinutos(0),
      atual: true,
    },
  ];
}

export function ajustesDemo(): Ajustes {
  return { discoAviso: 80, discoCritico: 90 };
}
