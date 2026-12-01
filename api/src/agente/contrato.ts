import { z } from 'zod';

const percentual = z.number().min(0).max(100).nullable();

const containerSchema = z.object({
  nome: z.string().min(1).max(255),
  estado: z.enum([
    'created',
    'running',
    'paused',
    'restarting',
    'removing',
    'exited',
    'dead',
  ]),
  saude: z.enum(['starting', 'healthy', 'unhealthy']).nullable(),
  iniciadoEm: z.iso.datetime().nullable(),
});

export const relatorioSchema = z.object({
  versaoContrato: z.literal(1),
  coletadoEm: z.iso.datetime(),
  coletaDockerOk: z.boolean(),
  servidor: z.object({
    cpuPercentual: percentual,
    ramPercentual: percentual,
    discoPercentual: percentual,
  }),
  containers: z.array(containerSchema).max(500),
});

export type Relatorio = z.infer<typeof relatorioSchema>;
