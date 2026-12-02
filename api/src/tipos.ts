export interface FonteAutenticada {
  id: string;
  nome: string;
}

export interface AparelhoAutenticado {
  id: string;
  nome: string;
}

export type AppEnv = {
  Bindings: Env;
  Variables: {
    fonte: FonteAutenticada;
    aparelho: AparelhoAutenticado;
  };
};
