import type { ContainerDocker } from './tipos';

const VERSAO_API = 'v1.44';

interface ResumoDocker {
  Id: string;
}

async function buscar(url: string, timeoutMs: number): Promise<Response> {
  return fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
}

export async function lerContainersDocker(
  urlBase: string,
  timeoutMs = 5000,
): Promise<ContainerDocker[]> {
  const respostaLista = await buscar(
    `${urlBase}/${VERSAO_API}/containers/json?all=true`,
    timeoutMs,
  );
  if (!respostaLista.ok) {
    throw new Error(
      `Docker respondeu ${respostaLista.status} ao listar containers`,
    );
  }
  const lista = (await respostaLista.json()) as ResumoDocker[];

  const detalhes = await Promise.all(
    lista.map(async (resumo) => {
      const resposta = await buscar(
        `${urlBase}/${VERSAO_API}/containers/${resumo.Id}/json`,
        timeoutMs,
      );
      if (resposta.status === 404) {
        return null;
      }
      if (!resposta.ok) {
        throw new Error(
          `Docker respondeu ${resposta.status} ao inspecionar ${resumo.Id}`,
        );
      }
      return (await resposta.json()) as ContainerDocker;
    }),
  );

  return detalhes.filter(
    (detalhe): detalhe is ContainerDocker => detalhe !== null,
  );
}
