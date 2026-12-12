# Farol (nome provisório): plano da versão 1

Monitor pessoal de VPS, containers, sites e APIs, com app Android.
Este documento reúne as decisões do planejamento. O que ainda não foi decidido está em **Pendências**.

## Como trabalhar neste projeto

- Fazer uma etapa pequena por vez e explicar o que foi feito e por quê. Entender o código faz parte do objetivo.
- **O assistente de código não faz commit.** Ao fim de cada etapa lógica, ele avisa e o Erick commita.
- Commits pequenos, no padrão Conventional Commits, com texto em português.
- Nunca pedir, mostrar ou versionar senhas, chaves e tokens.
- Em caso de Pendência ou conflito com este plano, perguntar antes de decidir.

## 1. Escopo da versão 1

**Entra:** várias VPS com Docker; sites e APIs por HTTP; status, incidentes e histórico básico; push, incluindo disco; vários aparelhos; desbloqueio local; manutenção temporária.

**Fica fora:** várias contas de usuário (cada pessoa interessada instalaria a própria cópia no futuro), alerta de CPU e RAM, VPS sem Docker.

Não deixar endereços nem dados pessoais fixos no código.

## 2. Arquitetura

```
Agente na VPS  --HTTPS-->  API no Workers  <--HTTPS--  App Android
                           |  D1 (banco)
                           |  tarefa agendada a cada minuto --> sites e APIs
                           +--> push para os aparelhos
```

| Parte  | Tecnologia                    | Papel                                           |
| ------ | ----------------------------- | ----------------------------------------------- |
| Agente | Node + TypeScript, em Docker  | Coleta e envia os dados. Não abre portas na VPS |
| API    | Cloudflare Workers + Hono     | Recebe dados, aplica regras, atende o app       |
| Banco  | Cloudflare D1 (estilo SQLite) | Estado atual e incidentes                       |
| App    | Expo                          | Telas, push e desbloqueio local                 |

Na API, separar as rotas da lógica de negócio.

### Agente

- A mesma imagem em todas as VPS, compatível com ARM e x86; muda só a configuração.
- Acessa o Docker por um proxy que permita somente a leitura necessária. O `docker.sock` pode dar controle da VPS: não expor o Docker à internet.
- O `inspect` do Docker devolve as variáveis de ambiente dos containers, que podem ter segredos. O agente envia **só os campos do contrato**, e o proxy fica numa rede isolada, acessível apenas pelo agente. Nunca conectar o code-server ao proxy.
- Descobre os containers a cada coleta, sem lista fixa.
- Não envia variáveis de ambiente, logs nem comandos dos containers.
- Métricas: CPU por `/proc/stat` (duas amostras com 1 s de intervalo, incluindo `steal`), RAM por `/proc/meminfo` (`MemAvailable`) e disco por `statfs`, descontando a reserva do administrador como o `df`. Testado em 27/11/2026: de dentro de um container, `/proc` mostra os valores da VPS inteira.
- O disco da VPS será montado numa pasta do container do agente, e o caminho dela vai por configuração.

## 3. Contrato do agente

`POST /agente/relatorios`, a cada minuto. O token vai no cabeçalho, via HTTPS, e identifica a fonte.

```json
{
  "versaoContrato": 1,
  "coletadoEm": "2026-11-26T20:47:00Z",
  "coletaDockerOk": true,
  "servidor": {
    "cpuPercentual": 23,
    "ramPercentual": 61,
    "discoPercentual": 44
  },
  "containers": [
    {
      "nome": "n8n",
      "estado": "running",
      "saude": "healthy",
      "iniciadoEm": "2026-11-23T12:00:00Z"
    }
  ]
}
```

- `coletadoEm` está em UTC. Para detectar falta de sinal, usar a hora de **recebimento** na API.
- `coletaDockerOk: false`: containers ficam **sem informação**, não ausentes.
- `saude` é `null` quando o container não tem healthcheck.
- Cada métrica do `servidor` pode ser `null` se a leitura dela falhar. A API trata isso como "sem informação" para aquela métrica.
- Se algum container não puder ser convertido, a coleta inteira vale como `coletaDockerOk: false`, sem lista parcial.
- Fluxo: autenticar, validar, processar, responder `204`.
- Erros: `401` token inválido ou revogado; `400` dados inválidos; `500` falha na API.
- Ao mudar o contrato, manter o suporte aos agentes antigos durante a atualização.

## 4. Regras

### Recursos

- Tipos: container, disco e URL.
- Estados: no ar, caiu, ausente, sem informação, em manutenção e arquivado.
- Container novo entra sozinho. Identificar por fonte + nome, porque o ID muda ao recriar.
- Container que some fica ausente. Só sai do monitoramento quando arquivado.
- Permitir ignorar containers temporários.

### Alertas

| Situação                                 | Regra                                                                                                                          |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Agente sem sinal                         | Alerta após 3 min                                                                                                              |
| Container parado, ausente ou `unhealthy` | Alerta se durar 3 min                                                                                                          |
| Site ou API                              | Teste a cada minuto. Sucesso = resposta 2xx em até 10 s, seguindo até 3 redirecionamentos HTTPS. Alerta após 3 falhas seguidas |
| Recuperação                              | Avisar; em sites, após 2 sucessos seguidos                                                                                     |
| Repetição                                | Um push no início do problema                                                                                                  |
| Disco                                    | Um push em 80% (aviso) e outro em 90% (crítico); limites ajustáveis e iguais para todas as VPS                                 |
| Oscilação do disco                       | Liberar o nível só 5 pontos abaixo do limite                                                                                   |
| Manutenção                               | Silencia até o horário definido e volta sozinha                                                                                |

- A saúde do container (`unhealthy`) só conta quando ele está rodando. O Docker mantém a última saúde mesmo depois de parar.
- VPS sem sinal: **um** alerta da fonte; containers ficam sem informação. Isso não prova que a VPS desligou.
- A falta de sinal é detectada pela tarefa agendada, não pela rota do agente.
- Os tempos são aproximados.
- Notificações mostram pouca informação, pois podem aparecer na tela bloqueada.

## 5. Banco

| Tabela       | Principais campos                                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `ajustes`    | limites de disco                                                                                                                     |
| `aparelhos`  | nome, hash do token de sessão, token de push, último acesso, revogado em                                                             |
| `fontes`     | nome, tipo, ambiente (laboratório ou produção), URL ou hash do token do agente, último sinal, CPU, RAM, manutenção até, arquivada em |
| `recursos`   | fonte, tipo, nome, estado, métricas atuais, problema desde, falhas e sucessos seguidos                                               |
| `incidentes` | recurso ou fonte, motivo, gravidade, aberto em, resolvido em                                                                         |

- Recurso único por fonte + tipo + nome.
- No máximo um incidente aberto por problema.
- Alertas de produção têm mais prioridade.
- Não guardar uma linha por verificação. Incidentes resolvidos ficam por 90 dias.
- O token de push precisa ser recuperável; os tokens de acesso são guardados só como hash.

## 6. Rotas

| Rota                        | Para quê                                                 |
| --------------------------- | -------------------------------------------------------- |
| `POST /agente/relatorios`   | Receber dados da VPS (token do agente)                   |
| `POST /sessoes`             | Receber chave de acesso e nome do aparelho; criar sessão |
| `DELETE /sessoes/atual`     | Sair do aparelho e parar o push                          |
| `GET /status`               | Resumo e hora da última verificação                      |
| `GET /fontes/:id`           | Detalhes, métricas e recursos                            |
| `GET /incidentes`           | Histórico com filtro e paginação                         |
| `POST /fontes`              | Cadastrar VPS, site ou API                               |
| `PATCH /fontes/:id`         | Editar, definir manutenção ou arquivar                   |
| `POST /fontes/:id/token`    | Trocar o token da VPS                                    |
| `PATCH /recursos/:id`       | Arquivar ou reativar                                     |
| `GET /aparelhos`            | Listar aparelhos                                         |
| `PUT /aparelhos/atual/push` | Salvar o token de push                                   |
| `DELETE /aparelhos/:id`     | Revogar acesso e parar o push                            |
| `GET /ajustes`              | Consultar limites de disco                               |
| `PATCH /ajustes`            | Alterar limites                                          |

- As rotas do app exigem sessão, exceto `POST /sessoes`.
- Token da VPS aparece só na criação ou na troca. A troca invalida o anterior.
- `POST /fontes` testa o site. Se falhar, avisar e permitir salvar. URL inválida ou bloqueada por segurança é recusada.
- Restringir os destinos que a verificação HTTP pode acessar, inclusive após redirecionamentos.
- Não há exclusão de fonte na versão 1: arquivar preserva o histórico.

## 7. Acesso e segurança

- Sem senha criada por pessoa: usar uma **chave aleatória de 256 bits**, gerada no computador e guardada em gerenciador de senhas.
- O hash SHA-256 da chave fica nos secrets do Workers. Esse hash rápido não serve para senhas comuns.
- A chave é informada uma vez por aparelho. A API devolve um token de sessão aleatório e exclusivo; o app guarda só o token, no `SecureStore`.
- Limitar tentativas de login.
- Sessão: expirar após 90 dias sem uso **somente se** a renovação em segundo plano funcionar bem no teste. Caso contrário, sem expiração automática, com revogação manual. Se uma sessão expirar, o push para e o app avisa ao ser aberto.
- Chave perdida: gerar outra e trocar o secret. Se vazou, revogar também todas as sessões e conferir os aparelhos.
- Cada agente tem um token próprio e revogável.
- Desbloqueio local: biometria compatível, com PIN ou padrão do celular como alternativa. Pedir ao abrir e ao voltar após um tempo em segundo plano. Não substitui a sessão da API.

## 8. App

- Referência visual: HUD de GTA VI (barras finas no topo esquerdo, estrelas e contador no topo direito, minimapa no canto inferior esquerdo, fundo desfocado), com identidade própria, sem logo, artes ou fontes do jogo. Seguir o protótipo.
- Fontes em lista rolável: Todas, cada VPS e sites.
- VPS mostra radar, CPU, RAM, disco e containers; site mostra código HTTP e tempo de resposta.
- Status sempre com texto ou ícone, além da cor.
- No primeiro acesso, o app pede o **endereço da API** (só HTTPS), a chave e o nome do aparelho, porque o endereço não fica fixo no código.
- Telas: acesso, status, cadastro de fonte, detalhes, histórico e ajustes (incluindo aparelhos).
- Prever telas vazias, carregando e sem internet. Com dados antigos, **não mostrar "tudo no ar"**; mostrar a hora da última verificação.
- Cadastro de VPS: nome, token e comando de instalação, "aguardando sinal" e containers detectados.
- Cadastro de site: nome, URL e teste imediato. Uma rota `/health` é opcional.

## 9. Limites do plano gratuito

Conferidos em pesquisa em 26/11/2026; confirmar na documentação oficial antes de publicar.

- Workers: 10 ms de CPU por execução; 50 chamadas externas por execução.
- D1: 100 mil linhas gravadas por dia. Cada VPS faz 1.440 envios por dia.
- Gravar só o necessário (o último sinal muda a cada envio). Índices também contam nas gravações.
- Conferir também os limites de consultas por execução do D1.
- Medir CPU, gravações e chamadas nos testes. Contar as chamadas de push.

## 10. Etapas

Cada etapa termina com um teste e pelo menos um commit.

1. **Base:** organizar o repositório (agente, API, app) e criar uma rota `/health`, rodando localmente e depois publicada.
2. **Testes de risco:** push e desbloqueio no Android; leitura do Docker e do disco no agente.
3. **Banco:** criar as tabelas no D1.
4. **Agente:** coletar e mostrar o JSON localmente.
5. **Recebimento:** autenticar, validar e salvar o relatório, com um token de teste.
6. **Regras:** incidentes, tolerâncias, falta de sinal e recuperação, com testes automatizados.
7. **HTTP:** verificações agendadas e restrições de URL.
8. **Acesso:** sessões, aparelhos e limite de tentativas.
9. **Rotas do app:** consultas, cadastros e ajustes. Nenhuma publicada sem autenticação.
10. **Push:** envio a vários aparelhos, sem repetição.
11. **App:** telas, estados e desbloqueio.
12. **Entrega:** medir limites, limpar histórico antigo, escrever o README com diagrama e criar modo demonstração sem dados reais.

## Andamento

- **27/11/2026 — agente:** projeto em `agente/` com TypeScript, `tsx`, Vitest e esbuild. Tipos do contrato, conversão do `inspect`, relatório com falha do Docker e de cada métrica isolada, métricas reais, cliente HTTP do Docker, configuração por variáveis de ambiente (o modo de exemplo precisa ser ligado explicitamente), Dockerfile em dois estágios e compose com `tecnativa/docker-socket-proxy` (só `CONTAINERS`, fixado pelo digest) numa rede interna. Repete a cada minuto com parada limpa (`SIGTERM`) e ignora containers temporários (`com.docker.compose.oneoff=True`) e os marcados com `farol.ignorar=true`. Testado na VPS: leu os containers reais, e o proxy respondeu 403 para listar imagens e para uma escrita.
- O disco é medido pela raiz do container, que fica no mesmo disco da VPS onde o Docker guarda os dados. Se isso mudar, montar uma pasta do disco certo.
- **02/12/2026 — API:** Worker `farol-api` publicado em `farol-api.ericksantana.workers.dev`, com Hono, D1 (local e remoto), autenticação do agente pelo hash do token, validação com Zod, regras de containers, disco e sinal (funções puras com testes) e verificação de sinal agendada a cada minuto. O agente envia os relatórios da VPS Oracle para a produção. O token do Cloudflare fica em `/workspace/.segredos/farol.env`, fora do repositório, e o token real do agente fica em `~/.farol/agente.env` na VPS.
- **02/12/2026 — acesso, app e push:** chave de acesso (hash no secret `HASH_CHAVE_ACESSO`), sessões e aparelhos com revogação, rota do token de push. App Expo mínimo (`app/`, projeto `@es-labs/farol`, Android `br.dev.ericksantana.farol`) no mesmo projeto Firebase do Finance.ai e com a mesma chave do FCM V1: autoriza o aparelho e registra o push. A tarefa agendada avisa aberturas e recuperações, resume vários alertas numa mensagem e respeita a manutenção. Com a segurança reforçada de push da es-labs, a API usa o robô `farol-api-push` (Viewer), no secret `EXPO_ACCESS_TOKEN`. O primeiro alerta real chegou em 02/12/2026.
- **03/12/2026 — verificação HTTP:** sites testados a cada minuto pela tarefa agendada, em paralelo. Só HTTPS e nomes de domínio, sem IP, `localhost` ou usuário e senha na URL, conferidos também a cada redirecionamento (até 3). Sucesso = 2xx (opção A: códigos aceitos configuráveis ficam para depois, se precisar). Portfólio e Finance.ai cadastrados em produção.
- **03/12/2026 — rotas do app:** `GET /status`, `GET /fontes/:id`, `GET /incidentes` (paginação por cursor com data e ID), `POST /fontes` (VPS devolve o token uma vez; site é validado e testado na hora), `PATCH /fontes/:id` (nome, ambiente, manutenção de até 7 dias, arquivar), `POST /fontes/:id/token`, `PATCH /recursos/:id` (arquivar ou reativar) e `GET`/`PATCH /ajustes`. Arquivar encerra os incidentes abertos em silêncio.
- App testado no aparelho (build de desenvolvimento): Mapa, Detalhe, Histórico e Ajustes funcionando; arquivar container testado com o mc-server
- Corrigido o ID da VPS Oracle no banco (tinha uma quebra de linha no final)
- Tela de Nova fonte (VPS com token, site com primeiro teste) e arquivar fonte pelo detalhe
- Diálogos de confirmação no tema do app
- Aba principal renomeada para Painel, com faixa de objetivo mostrando o alerta mais grave
- ESLint configurado no app
- Bloqueio com biometria ou trava do celular (rebloqueia após 1 min fora do app)
- Tela de acesso no estilo HUD, sem pedir biometria logo após o login
- Notificações com o nome do recurso
- Avisos e confirmações no tema do app (sem Alert nativo)
- Botão de copiar o token e geração de token novo para VPS (build de desenvolvimento novo)
- Etapa 11 concluída
- Limite de 5 tentativas de login por minuto por IP, com contagem no D1 (o limitador nativo da Cloudflare não bloqueou nos testes)
- CI/CD: GitHub Actions publica a imagem do agente (amd64 e arm64) em ghcr.io/ericksantanadasilva/farol-agente, com os testes rodando no build
- VPS Oracle usando a imagem publicada
- Limites do plano gratuito medidos: gravações no D1 eram ~48% do limite diário; com a gravação só quando muda (ou a cada 10 min), caíram para ~6,5%. Requisições ~3%, CPU mediana 3 ms
- Painel próprio no detalhe de sites
- Remover recursos arquivados, preservando o nome no histórico
- Build de produção (APK) no Poco, com splash screen e EAS Update (runtime version por fingerprint)
- Atualizações do app publicadas pelo GitHub Actions (workflow manual "Atualização do app"), porque o compilador do Hermes não roda na VPS ARM
- Versão e atualização em uso aparecem no fim dos Ajustes
- "Quem vigia o vigia": o cron avisa o healthchecks.io a cada execução (e /fail ao quebrar); sem batimentos por 6 min, o aviso chega pelo Telegram, sem depender do Farol
- Modo de demonstração: botão no acesso, dados de exemplo no próprio app, ações bloqueadas e faixa de aviso (também na produção, pelo EAS Update)
- README com arquitetura, decisões técnicas e prints; licença MIT
- Repositório público, com histórico revisado (nenhum segredo commitado) e release v1.0.0 com o APK de demonstração
- Etapa 12 concluída: primeira versão do Farol entregue

**Próximo:**

Etapa 12 — entrega

1. Repositório público: revisar segredos no histórico do Git e o `.gitignore`, publicar a release com o APK de demonstração

Manutenção

- Atualizar os pacotes do SDK 58 (npx expo install --fix) e fazer novos builds de desenvolvimento e produção

Opcionais

- Códigos HTTP aceitos por site (para APIs que respondem 401 de propósito)
- Contrato compartilhado entre o agente e a API
- Histórico no estilo de notificações
- Texto "verificado há" dos sites (pode mostrar até 10 min)

Ideias guardadas: minimapa com rota de GPS, estatísticas (disponibilidade em 7 dias, maior sequência sem alerta)

## Pendências

Propostas abaixo ainda **não foram aprovadas**.

- **Recuperação de containers e disco:** decidido na implementação. Container recuperado na primeira leitura boa; disco quando cai 5 pontos abaixo do limite.
- **Nome definitivo.**

## Limitações conhecidas

- No sistema da Xiaomi (testado no Poco X5), a tela de PIN do Android aparece com fundo branco e texto claro. No Motorola fica normal. Não é desenhada pelo app.
