export interface FonteAutenticada {
  id: string;
  nome: string;
}

export type AppEnv = {
  Bindings: Env;
  Variables: {
    fonte: FonteAutenticada;
  };
};
