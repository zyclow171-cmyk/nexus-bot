# Nexus Bot — WhatsApp + painel Sigma (GLOBAL-PLAY)

Bot de WhatsApp próprio, feito para substituir o BotBot, sem mensalidade.
Ele usa a Evolution API (open source, em cima do Baileys) para falar com o
WhatsApp, e a API do painel Sigma para criar o teste grátis na hora.

## Como funciona

1. O cliente chama no WhatsApp e digita `1`.
2. O Nexus Bot recebe a mensagem pela Evolution API (webhook).
3. O bot chama a API do Sigma (`POST /customers`) com o plano de teste.
4. O Sigma devolve usuário, senha e validade do teste.
5. O bot manda os dados do teste no WhatsApp do cliente.

## O que precisa

- Um servidor/VPS com Docker (ou o PC do Rodrigo com Docker).
- Um número de WhatsApp SÓ para o bot (não usar o número pessoal 21964816185:
  o WhatsApp pode bloquear o número por uso de automação não oficial).
- A URL do painel Sigma e o token da API do Sigma (em Desenvolvedores).
- O ID do plano de teste no Sigma (ver com `GET /packages?isTrial=true`).

## Subir

```bash
cp .env.example .env
# preencher SIGMA_API_URL, SIGMA_API_TOKEN e SIGMA_TRIAL_PACKAGE_ID
docker compose up -d
```

Depois, abrir o Evolution Manager, criar a instância `nexus-bot` e ler o
QR Code com o WhatsApp do bot.

## Estrutura

- `docker-compose.yml` — Evolution API + Postgres + Redis
- `bot/` — Nexus Bot (Node.js): recebe o webhook e fala com o Sigma
- `bot/index.js` — fluxo "1" → teste grátis
- `bot/sigma.js` — chamadas à API do Sigma
- `.env.example` — variáveis sem segredo

## Segurança

- Nunca colocar o token do Sigma no código. Só no `.env`, que não vai para o GitHub.
- O token do Sigma é de super-admin: quem tem ele controla o painel. Não compartilhar.
- O bot só cria teste. Não envia mensagem em massa e não inicia conversa sozinho.
