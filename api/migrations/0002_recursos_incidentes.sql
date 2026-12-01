-- Migration number: 0002 	 2026-12-01T22:23:30.753Z
CREATE TABLE recursos (
  id TEXT PRIMARY KEY,
  fonte_id TEXT NOT NULL REFERENCES fontes (id),
  tipo TEXT NOT NULL CHECK (tipo IN ('container', 'disco', 'url')),
  nome TEXT NOT NULL,
  estado TEXT NOT NULL
    CHECK (estado IN ('ok', 'aviso', 'critico', 'ausente', 'sem_informacao')),
  detalhes TEXT,
  problema_desde TEXT,
  falhas_seguidas INTEGER NOT NULL DEFAULT 0,
  sucessos_seguidos INTEGER NOT NULL DEFAULT 0,
  atualizado_em TEXT NOT NULL,
  arquivado_em TEXT,
  UNIQUE (fonte_id, tipo, nome)
);

CREATE TABLE incidentes (
  id TEXT PRIMARY KEY,
  fonte_id TEXT NOT NULL REFERENCES fontes (id),
  recurso_id TEXT REFERENCES recursos (id),
  motivo TEXT NOT NULL,
  gravidade TEXT NOT NULL CHECK (gravidade IN ('aviso', 'critico')),
  aberto_em TEXT NOT NULL,
  resolvido_em TEXT,
  notificado_em TEXT
);

CREATE UNIQUE INDEX incidentes_um_aberto_por_problema
  ON incidentes (fonte_id, COALESCE(recurso_id, ''), motivo)
  WHERE resolvido_em IS NULL;

CREATE INDEX incidentes_por_abertura ON incidentes (aberto_em);