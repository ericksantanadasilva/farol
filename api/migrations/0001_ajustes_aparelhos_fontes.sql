-- Migration number: 0001 	 2026-12-01T22:19:21.960Z
CREATE TABLE ajustes (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  disco_aviso INTEGER NOT NULL DEFAULT 80,
  disco_critico INTEGER NOT NULL DEFAULT 90,
  CHECK (disco_aviso < disco_critico)
);

INSERT INTO ajustes (id) VALUES (1);

CREATE TABLE aparelhos (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  hash_sessao TEXT NOT NULL UNIQUE,
  token_push TEXT,
  criado_em TEXT NOT NULL,
  ultimo_acesso_em TEXT NOT NULL,
  revogado_em TEXT
);

CREATE TABLE fontes (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('vps', 'http')),
  ambiente TEXT NOT NULL DEFAULT 'laboratorio'
    CHECK (ambiente IN ('laboratorio', 'producao')),
  url TEXT,
  hash_token_agente TEXT UNIQUE,
  ultimo_sinal_em TEXT,
  cpu_percentual REAL,
  ram_percentual REAL,
  manutencao_ate TEXT,
  criada_em TEXT NOT NULL,
  arquivada_em TEXT,
  CHECK (
    (tipo = 'vps' AND hash_token_agente IS NOT NULL AND url IS NULL)
    OR (tipo = 'http' AND url IS NOT NULL AND hash_token_agente IS NULL)
  )
);