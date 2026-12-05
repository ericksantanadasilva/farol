-- Migration number: 0004 	 2026-12-05T02:26:18.010Z
CREATE TABLE tentativas_login (
  ip TEXT NOT NULL,
  janela TEXT NOT NULL,
  total INTEGER NOT NULL,
  PRIMARY KEY (ip, janela)
);