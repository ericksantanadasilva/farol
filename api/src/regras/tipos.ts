export type EstadoRecurso =
  | 'ok'
  | 'aviso'
  | 'critico'
  | 'ausente'
  | 'sem_informacao';

export interface Avaliacao {
  estado: EstadoRecurso;
  motivo: string | null;
}
