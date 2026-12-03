import { Hono } from 'hono';
import { autenticarAparelho } from '../acesso/autenticar';
import type { AppEnv } from '../tipos';
import { lerDetalhes } from './detalhes';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import { validarDestino } from '../http/destino';
import { testarUrl } from '../http/testar';
import { respostaOk } from '../regras/http';
import { gerarId, gerarToken, hashToken } from '../seguranca/tokens';

interface LinhaFonteDetalhe {
  id: string;
  nome: string;
  tipo: 'vps' | 'http';
  ambiente: 'laboratorio' | 'producao';
  url: string | null;
  ultimo_sinal_em: string | null;
  cpu_percentual: number | null;
  ram_percentual: number | null;
  manutencao_ate: string | null;
  criada_em: string;
}

interface LinhaRecurso {
  id: string;
  tipo: string;
  nome: string;
  estado: string;
  detalhes: string | null;
  problema_desde: string | null;
  atualizado_em: string;
  arquivado_em: string | null;
}

interface LinhaIncidente {
  id: string;
  recurso_id: string | null;
  motivo: string;
  gravidade: string;
  aberto_em: string;
}

export const fontes = new Hono<AppEnv>();

fontes.use('*', autenticarAparelho);

fontes.get('/:id', async (c) => {
  const id = c.req.param('id');
  const db = c.env.DB;

  const fonte = await db
    .prepare(
      `SELECT id, nome, tipo, ambiente, url, ultimo_sinal_em, cpu_percentual,
         ram_percentual, manutencao_ate, criada_em
       FROM fontes WHERE id = ? AND arquivada_em IS NULL`,
    )
    .bind(id)
    .first<LinhaFonteDetalhe>();

  if (!fonte) {
    return c.json({ erro: 'fonte não encontrada' }, 404);
  }

  const [recursos, incidentes] = await Promise.all([
    db
      .prepare(
        `SELECT id, tipo, nome, estado, detalhes, problema_desde, atualizado_em, arquivado_em
         FROM recursos WHERE fonte_id = ?
         ORDER BY arquivado_em IS NOT NULL,
           CASE estado
             WHEN 'critico' THEN 0 WHEN 'ausente' THEN 1 WHEN 'aviso' THEN 2
             WHEN 'sem_informacao' THEN 3 ELSE 4
           END,
           nome`,
      )
      .bind(id)
      .all<LinhaRecurso>(),
    db
      .prepare(
        `SELECT id, recurso_id, motivo, gravidade, aberto_em FROM incidentes
         WHERE fonte_id = ? AND resolvido_em IS NULL
         ORDER BY aberto_em DESC`,
      )
      .bind(id)
      .all<LinhaIncidente>(),
  ]);

  return c.json({
    fonte: {
      id: fonte.id,
      nome: fonte.nome,
      tipo: fonte.tipo,
      ambiente: fonte.ambiente,
      url: fonte.url,
      ultimoSinalEm: fonte.ultimo_sinal_em,
      cpuPercentual: fonte.cpu_percentual,
      ramPercentual: fonte.ram_percentual,
      manutencaoAte: fonte.manutencao_ate,
      emManutencao:
        fonte.manutencao_ate !== null &&
        new Date(fonte.manutencao_ate) > new Date(),
      criadaEm: fonte.criada_em,
    },
    recursos: recursos.results.map((r) => ({
      id: r.id,
      tipo: r.tipo,
      nome: r.nome,
      estado: r.estado,
      detalhes: lerDetalhes(r.detalhes),
      problemaDesde: r.problema_desde,
      atualizadoEm: r.atualizado_em,
      arquivado: r.arquivado_em !== null,
    })),
    incidentesAbertos: incidentes.results.map((i) => ({
      id: i.id,
      recursoId: i.recurso_id,
      motivo: i.motivo,
      gravidade: i.gravidade,
      abertoEm: i.aberto_em,
    })),
  });
});

const nome = z.string().trim().min(1).max(60);
const ambiente = z.enum(['laboratorio', 'producao']).default('laboratorio');

const novaFonteSchema = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('vps'), nome, ambiente }),
  z.object({
    tipo: z.literal('http'),
    nome,
    ambiente,
    url: z.string().trim().max(500),
  }),
]);

fontes.post('/', zValidator('json', novaFonteSchema), async (c) => {
  const dados = c.req.valid('json');
  const id = gerarId();
  const agora = new Date().toISOString();

  if (dados.tipo === 'vps') {
    const token = gerarToken();
    await c.env.DB.prepare(
      `INSERT INTO fontes (id, nome, tipo, ambiente, hash_token_agente, criada_em)
       VALUES (?, ?, 'vps', ?, ?, ?)`,
    )
      .bind(id, dados.nome, dados.ambiente, await hashToken(token), agora)
      .run();

    return c.json({ id, tipo: 'vps', nome: dados.nome, token }, 201);
  }

  const erroDestino = validarDestino(dados.url);
  if (erroDestino) {
    return c.json({ erro: erroDestino }, 400);
  }

  const teste = await testarUrl(dados.url);
  await c.env.DB.prepare(
    `INSERT INTO fontes (id, nome, tipo, ambiente, url, criada_em)
     VALUES (?, ?, 'http', ?, ?, ?)`,
  )
    .bind(id, dados.nome, dados.ambiente, dados.url, agora)
    .run();

  return c.json(
    {
      id,
      tipo: 'http',
      nome: dados.nome,
      teste: { ...teste, ok: respostaOk(teste.status) },
    },
    201,
  );
});

const MANUTENCAO_MAXIMA_MS = 7 * 24 * 60 * 60 * 1000;

const edicaoSchema = z
  .object({
    nome: nome.optional(),
    ambiente: z.enum(['laboratorio', 'producao']).optional(),
    manutencaoAte: z.iso.datetime().nullable().optional(),
    arquivar: z.literal(true).optional(),
  })
  .refine((d) => Object.keys(d).length > 0, { message: 'Nada para alterar' });

fontes.patch('/:id', zValidator('json', edicaoSchema), async (c) => {
  const id = c.req.param('id');
  const dados = c.req.valid('json');
  const agora = new Date();

  if (dados.manutencaoAte) {
    const fim = new Date(dados.manutencaoAte).getTime();
    if (fim > agora.getTime() + MANUTENCAO_MAXIMA_MS) {
      return c.json({ erro: 'A manutenção pode durar no máximo 7 dias' }, 400);
    }
  }

  const campos: string[] = [];
  const valores: (string | null)[] = [];
  if (dados.nome !== undefined) {
    campos.push('nome = ?');
    valores.push(dados.nome);
  }
  if (dados.ambiente !== undefined) {
    campos.push('ambiente = ?');
    valores.push(dados.ambiente);
  }
  if (dados.manutencaoAte !== undefined) {
    campos.push('manutencao_ate = ?');
    valores.push(dados.manutencaoAte);
  }
  if (dados.arquivar) {
    campos.push('arquivada_em = ?');
    valores.push(agora.toISOString());
  }

  const comandos = [
    c.env.DB.prepare(
      `UPDATE fontes SET ${campos.join(', ')} WHERE id = ? AND arquivada_em IS NULL`,
    ).bind(...valores, id),
  ];
  if (dados.arquivar) {
    const quando = agora.toISOString();
    comandos.push(
      c.env.DB.prepare(
        `UPDATE incidentes SET resolvido_em = ?, recuperacao_notificada_em = ?
         WHERE fonte_id = ? AND resolvido_em IS NULL`,
      ).bind(quando, quando, id),
    );
  }

  const [resultado] = await c.env.DB.batch(comandos);
  if (resultado.meta.changes === 0) {
    return c.json({ erro: 'fonte não encontrada' }, 404);
  }
  return c.body(null, 204);
});

fontes.post('/:id/token', async (c) => {
  const token = gerarToken();
  const resultado = await c.env.DB.prepare(
    `UPDATE fontes SET hash_token_agente = ?
     WHERE id = ? AND tipo = 'vps' AND arquivada_em IS NULL`,
  )
    .bind(await hashToken(token), c.req.param('id'))
    .run();

  if (resultado.meta.changes === 0) {
    return c.json({ erro: 'VPS não encontrada' }, 404);
  }
  return c.json({ token });
});
