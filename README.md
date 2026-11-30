# MELÔH — site

Loja da MELÔH: bolsas de crochê feitas à mão. React + Vite + Tailwind, hospedado na Vercel, com Supabase, SuperFrete e Mercado Pago (Checkout Pro).

## Rodar no computador

```bash
npm install
cp .env.example .env.local   # preencha só com credenciais de TESTE
npm run dev                  # http://localhost:5173
```

Para testar também as rotas de `/api`, use `npx vercel dev` (pede login na Vercel).

## Estrutura

- `src/` — site (páginas, componentes, sacola salva no navegador)
- `shared/loja.ts` — regras da loja (preço, Pix 10% só na bolsa, frete grátis acima de R$ 700, sacola R$ 12,90, 3x sem juros). **Usado pelo site e pelo servidor**, para o valor cobrado ser sempre calculado no servidor.
- `api/` — funções do servidor na Vercel (frete, pagamento, webhook)
- `public/fotos/` — fotos das bolsas (ver abaixo)

## Fotos

Exportar do Figma (JPG, largura 1200 px) com estes nomes:

- `hero.jpg`, `atelie.jpg`
- `<cor>-1.jpg` … `<cor>-5.jpg` para `azul`, `preta`, `off-white`, `verde`, `cappuccino` (a 1 é a foto principal)

## Banco (Supabase)

`supabase/migrations/20261128120000_pedidos.sql` cria:

- `pedidos` — contato, entrega, frete, valores (centavos), status e ids do Mercado Pago
- `itens_pedido` — cor, ferragem, quantidade e preço de cada bolsa
- `eventos_pagamento` — avisos do Mercado Pago já processados (evita duplicar)
- RLS ligado: só o servidor grava; a cliente logada só lê os próprios pedidos
- Limpeza diária (pg_cron): apaga dados pessoais e a conta 30 dias após a entrega

Para aplicar: Supabase › SQL Editor › colar o arquivo › Run.

## Frete (SuperFrete)

- `POST /api/frete` com `{ cep, quantidade }` → opções (PAC, SEDEX…) com preço e prazo total (3 dias de produção + transporte).
- Frete grátis acima de R$ 700 na opção mais barata.
- Seguro com o valor das bolsas (a MELÔH devolve o valor em caso de extravio).
- Medidas e peso da caixa em `shared/loja.ts` › `EMBALAGEM` — **provisórios, confirmar**.
- Sandbox: `SUPERFRETE_API_URL=https://sandbox.superfrete.com`. Produção: `https://api.superfrete.com` com o token de produção.

## Pagamento (Mercado Pago — Checkout Pro via Orders API)

- `POST /api/pedidos`: valida os dados, recalcula frete e valores, salva no Supabase e cria a order no Mercado Pago. Devolve o `checkoutUrl`.
- Pix: a order só aceita Pix (valor já com 10% na bolsa). Cartão ou boleto: Pix fica de fora; cartão em até 3x sem juros. Débito não é aceito.
- `GET /api/pedido?id=`: resumo sem dados pessoais; ao voltar do Mercado Pago, confere o status direto na API.
- `POST /api/webhook-mp`: aviso do evento **Order**. Confere a assinatura (`MP_WEBHOOK_SECRET`) e busca a order na API antes de mudar o status.
- Variáveis: `MP_ACCESS_TOKEN` (teste primeiro) e `MP_WEBHOOK_SECRET`.

## E-mails (Resend)

- "Bolsa em produção" quando o pagamento é confirmado; "Aguardando pagamento" quando o boleto é gerado.
- Cada e-mail sai no máximo uma vez por pedido (colunas `email_*_em`).
- Sem `RESEND_API_KEY`, nada é enviado (só log). Com o remetente de teste `onboarding@resend.dev`, o Resend só entrega para o e-mail da própria conta.
- Para enviar às clientes: verificar o domínio `usemeloh.com.br` no Resend e trocar `EMAIL_REMETENTE`.
- "Bolsa enviada" (com rastreio) entra junto com o painel de pedidos.

## Segurança

- Chaves e tokens só em `.env.local` (no computador) e em Vercel › Settings › Environment Variables. Nunca no código, no GitHub ou em chat.
- O total do pedido é recalculado no servidor; o navegador só envia cor, ferragem, quantidade, CEP e opção de sacola.
- O pedido só é marcado como pago pelo webhook do Mercado Pago, consultando o pagamento na API.

## Etapas

1. ✅ Base: tokens do Figma, rotas, cabeçalho/rodapé, Home, Produto por cor, Sacola
2. ✅ Supabase: tabelas e RLS (`supabase/migrations`)
3. ✅ Frete (SuperFrete) — `api/frete.ts`; testes em `tests/` (`npm test`)
4. ✅ Pagamento (Mercado Pago, Checkout Pro via Orders API) + webhook
5. E-mails, acompanhar pedido, páginas legais, quiz
6. Publicação na Vercel (teste → produção)
