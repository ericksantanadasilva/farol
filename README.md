# Farol

Monitor pessoal de VPS, containers Docker e sites, com app Android e alertas push.

[![Imagem do agente](https://github.com/ericksantanadasilva/farol/actions/workflows/agente.yml/badge.svg)](https://github.com/ericksantanadasilva/farol/actions/workflows/agente.yml)

<p align="center">
  <img src="docs/prints/painel.png" width="220" alt="Painel com a faixa de alerta" />
  <img src="docs/prints/detalhe-vps.png" width="220" alt="Detalhe de uma VPS" />
  <img src="docs/prints/historico.png" width="220" alt="Histórico de incidentes" />
</p>

<p align="center">
  <img src="docs/prints/notificacao.png" width="220" alt="Notificação de alerta" />
</p>

**Quer ver funcionando?** Baixe o APK na [página de releases](https://github.com/ericksantanadasilva/farol/releases) e toque em **VER DEMONSTRAÇÃO** na tela de acesso. O modo de demonstração usa dados de exemplo e não precisa de servidor nenhum.

---

## O que ele faz

- **Containers:** avisa quando um container para, fica sem saúde no healthcheck ou some.
- **Disco:** aviso em 80% e alerta crítico em 90% (ajustáveis no app).
- **VPS sem sinal:** se o agente para de enviar relatórios por 3 minutos, a VPS é marcada como sem sinal.
- **Sites e APIs:** testa cada endereço a cada minuto e alerta depois de 3 falhas seguidas.
- **Um alerta por problema:** abre um incidente quando algo quebra e avisa de novo quando volta ao normal, sem repetir notificações.
- **Manutenção:** pausa os alertas de uma fonte por até 7 dias.
- **Vários aparelhos:** cada celular tem a própria sessão, que pode ser revogada pelo app.
- **Bloqueio:** o app pede a biometria ou a trava do celular depois de 1 minuto fora dele.
- **Escala sem mudar código:** novas VPS e sites são cadastrados pelo próprio app, e containers novos entram no monitoramento sozinhos.

## Arquitetura

```mermaid
flowchart LR
  subgraph VPS
    D[Docker] --> P[socket-proxy<br/>somente leitura]
    P --> A[Agente]
  end
  A -- relatório a cada 1 min --> W[API<br/>Cloudflare Workers]
  W <--> DB[(D1 / SQLite)]
  C[Cron a cada 1 min] --> W
  W -- testa --> S[Sites e APIs]
  W -- push --> E[Expo Push] --> APP[App Android]
  APP -- consulta --> W
  C -- batimento --> H[healthchecks.io]
  H -. se parar .-> T[Telegram]
```

- **Agente** (`agente/`): roda em cada VPS, num container. A cada minuto lê CPU, RAM, disco e a lista de containers, e envia um relatório para a API.
- **API** (`api/`): recebe os relatórios, aplica as regras, guarda o estado e os incidentes, testa os sites e envia as notificações. Um cron roda a cada minuto para detectar VPS sem sinal e testar os sites.
- **App** (`app/`): mostra o estado de tudo, o histórico, e permite cadastrar fontes, arquivar recursos e pausar alertas.

## Decisões técnicas

**O agente envia, a API nunca acessa a VPS.** A VPS não precisa abrir nenhuma porta. Cada agente se identifica com um token próprio, gerado no cadastro da VPS e mostrado uma única vez.

**O agente não toca no socket do Docker.** Ele conversa com um [docker-socket-proxy](https://github.com/Tecnativa/docker-socket-proxy) que só libera a leitura da lista de containers, numa rede interna, sem saída para a internet. A imagem do proxy é fixada pelo digest.

**Segredos guardados só como hash.** Os tokens dos agentes, as sessões dos aparelhos e a chave de acesso ficam no banco (ou nos segredos do Worker) apenas como hash SHA-256, e as comparações são feitas em tempo constante.

**Proteção contra SSRF nos sites.** Como a API faz requisições para endereços cadastrados pelo usuário, só aceita HTTPS, recusa IPs, `localhost` e usuário e senha na URL, e confere essas regras de novo a cada redirecionamento (no máximo 3).

**Limite de tentativas de login feito no D1.** O limitador nativo do Workers não bloqueou nenhuma tentativa nos testes (30 tentativas seguidas, todas liberadas), já que a contagem dele é aproximada e local a cada servidor. Ele foi trocado por um contador próprio, por IP e por minuto, no D1, que é exato: 5 tentativas por minuto e, a partir da 6ª, `429`. As tentativas bloqueadas não geram gravação no banco.

**Medição dos limites do plano gratuito.** Com uma VPS e alguns sites, as gravações no D1 chegavam a ~48% do limite diário, porque cada relatório regravava todos os containers, mesmo sem mudança. Agora um recurso só é gravado quando muda algo importante (ou a cada 10 minutos, para manter o "atualizado há"). As gravações caíram **82%**, para ~6,5% do limite, sem atrasar nenhum alerta. As requisições ficam em ~3% do limite, e a mediana de CPU em 3 ms.

**Quem vigia o vigia.** Se o próprio cron parar (um erro no código, o limite do banco estourado, um problema na Cloudflare), ninguém seria avisado. Por isso, ao fim de cada execução, o cron manda um batimento para o [healthchecks.io](https://healthchecks.io). Se os batimentos param, o aviso chega pelo Telegram, por um caminho que não depende do Farol.

**Regras como funções puras.** As decisões (quando abrir ou resolver um incidente, o que fazer com o disco, quando gravar) ficam em funções sem acesso ao banco, que recebem o estado e a hora e devolvem um plano. Isso deixa as regras fáceis de testar, e o código que fala com o banco só executa o plano, numa transação.

**Imagem do agente multiarquitetura.** O GitHub Actions roda o typecheck e os testes, faz o build para `amd64` e `arm64` e publica em `ghcr.io`. Se um teste falha, a imagem não é publicada.

**Atualizações do app sem novo build.** O app usa o EAS Update, com a runtime version calculada por fingerprint, para uma atualização nunca chegar num build incompatível. As atualizações são publicadas por um workflow manual no GitHub Actions, porque o compilador do Hermes não roda em ARM, que é a arquitetura da VPS onde o projeto é desenvolvido.

## Regras de alerta

| Situação                  | Quando alerta                                                    | Quando resolve            |
| ------------------------- | ---------------------------------------------------------------- | ------------------------- |
| Container parado ou sumiu | Depois de 3 minutos                                              | Quando volta a rodar      |
| Container sem saúde       | Rodando e `unhealthy` por 3 minutos                              | Quando volta a `healthy`  |
| Disco                     | 80% (aviso) e 90% (crítico)                                      | 5 pontos abaixo do limite |
| VPS sem sinal             | 3 minutos sem relatório                                          | No próximo relatório      |
| Site ou API               | 3 falhas seguidas (resposta fora de 2xx ou sem resposta em 10 s) | 2 sucessos seguidos       |

Containers com a label `farol.ignorar=true` e containers temporários do Compose (`docker compose run`) não são monitorados.

## Tecnologias

| Parte  | Tecnologias                                                                                            |
| ------ | ------------------------------------------------------------------------------------------------------ |
| Agente | Node 22, TypeScript, esbuild, Vitest, Docker (multi-stage, usuário sem privilégios)                    |
| API    | Cloudflare Workers, Hono, D1 (SQLite), Zod, Vitest                                                     |
| App    | Expo (SDK 58), Expo Router, TanStack Query, SecureStore, expo-notifications, expo-local-authentication |
| Infra  | GitHub Actions, GitHub Container Registry, EAS Build e EAS Update, healthchecks.io                     |

Testes: 96 na API e 45 no agente.

## Instalando o agente numa VPS

Com a VPS cadastrada no app (que mostra o token uma única vez):

1. Crie o arquivo de ambiente e proteja ele:

   ```sh
   mkdir -p ~/.farol
   echo 'FAROL_API_TOKEN=<token mostrado no app>' > ~/.farol/agente.env
   chmod 600 ~/.farol/agente.env
   ```

2. Copie o [`agente/compose.yaml`](agente/compose.yaml) para uma pasta da VPS e suba:

   ```sh
   docker compose up -d
   ```

3. Em até um minuto, a VPS aparece no app com os containers.

Para atualizar o agente: `docker compose pull` e `docker compose up -d`.

## Estrutura

```
farol/
├── agente/   # coleta na VPS e envia os relatórios
├── api/      # Cloudflare Worker: regras, banco, cron e notificações
├── app/      # app Android (Expo)
└── .github/  # build da imagem do agente e publicação das atualizações do app
```

## Limitações conhecidas

- É um projeto de uso pessoal: uma conta só, com vários aparelhos.
- Só Android por enquanto.
- No sistema da Xiaomi (testado num Poco X5), a tela de PIN do Android aparece com fundo branco e texto claro. Em outros aparelhos fica normal, e ela não é desenhada pelo app.

## Licença

[MIT](LICENSE)

## Autor

Erick Sant'Ana da Silva · [ericksantana.dev.br](https://ericksantana.dev.br)
