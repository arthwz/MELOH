-- MELÔH — pedidos, itens e eventos de pagamento
-- Regras: valores em centavos; RLS ligado em tudo; quem grava é só o servidor
-- (funções /api na Vercel, com a service role key). A cliente logada só LÊ os
-- próprios pedidos. Dados pessoais são apagados 30 dias após a entrega.

create type public.status_pedido as enum (
  'aguardando_pagamento', 'pago', 'em_producao', 'enviado', 'entregue',
  'pagamento_recusado', 'cancelado', 'devolvido'
);
create type public.forma_pagamento as enum ('pix', 'cartao_ou_boleto');

create table public.pedidos (
  id               uuid primary key default gen_random_uuid(),
  numero           bigint generated always as identity (start with 1001) unique,
  status           public.status_pedido not null default 'aguardando_pagamento',
  cliente_id       uuid references auth.users (id) on delete set null,

  -- contato e entrega (ficam nulos depois da limpeza de dados pessoais)
  email            text,
  nome             text,
  celular          text,
  cpf              text,
  cep              text,
  rua              text,
  numero_endereco  text,
  complemento      text,
  bairro           text,
  cidade           text,
  uf               char(2),

  -- frete (SuperFrete)
  frete_servico    text,
  frete_prazo_dias integer check (frete_prazo_dias >= 0),
  frete_valor      integer not null default 0 check (frete_valor >= 0),
  codigo_rastreio  text,

  -- valores (centavos), sempre calculados no servidor
  forma_pagamento  public.forma_pagamento not null,
  sacola_presente  boolean not null default false,
  subtotal         integer not null check (subtotal > 0),
  valor_sacola     integer not null default 0 check (valor_sacola >= 0),
  desconto_pix     integer not null default 0 check (desconto_pix >= 0),
  total            integer not null check (total > 0),

  -- Mercado Pago
  mp_preference_id text unique,
  mp_payment_id    text unique,

  criado_em          timestamptz not null default now(),
  atualizado_em      timestamptz not null default now(),
  pago_em            timestamptz,
  enviado_em         timestamptz,
  entregue_em        timestamptz,
  dados_apagados_em  timestamptz
);

create table public.itens_pedido (
  id             bigint generated always as identity primary key,
  pedido_id      uuid not null references public.pedidos (id) on delete cascade,
  cor            text not null check (cor in ('Azul', 'Preta', 'Off-white', 'Verde', 'Cappuccino')),
  ferragem       text not null check (ferragem in ('Dourada', 'Ônix')),
  quantidade     integer not null check (quantidade between 1 and 10),
  preco_unitario integer not null check (preco_unitario > 0)
);

-- Registro dos avisos (webhooks) do Mercado Pago; evita processar o mesmo aviso duas vezes
create table public.eventos_pagamento (
  id            bigint generated always as identity primary key,
  pedido_id     uuid references public.pedidos (id) on delete set null,
  mp_payment_id text not null,
  status        text not null,
  recebido_em   timestamptz not null default now(),
  unique (mp_payment_id, status)
);

create index pedidos_cliente_id_idx on public.pedidos (cliente_id);
create index pedidos_status_idx on public.pedidos (status);
create index itens_pedido_pedido_id_idx on public.itens_pedido (pedido_id);
create index eventos_pagamento_pedido_id_idx on public.eventos_pagamento (pedido_id);

-- atualizado_em automático
create function public.tocar_atualizado_em() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  return new;
end $$;

create trigger pedidos_atualizado_em before update on public.pedidos
for each row execute function public.tocar_atualizado_em();

-- RLS
alter table public.pedidos enable row level security;
alter table public.itens_pedido enable row level security;
alter table public.eventos_pagamento enable row level security;

create policy "cliente lê os próprios pedidos" on public.pedidos
  for select to authenticated using (cliente_id = (select auth.uid()));

create policy "cliente lê os itens dos próprios pedidos" on public.itens_pedido
  for select to authenticated using (
    exists (select 1 from public.pedidos p where p.id = pedido_id and p.cliente_id = (select auth.uid()))
  );
-- eventos_pagamento: sem política = ninguém além do servidor acessa.

-- Limpeza de dados pessoais: 30 dias após a entrega (ou após cancelamento/recusa).
-- Nota fiscal fica guardada pelo emissor de NF-e, conforme a lei fiscal.
create function public.apagar_dados_pessoais_antigos() returns integer
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  update public.pedidos set
    email = null, nome = null, celular = null, cpf = null,
    rua = null, numero_endereco = null, complemento = null, bairro = null,
    dados_apagados_em = now()
  where dados_apagados_em is null
    and (
      (status in ('entregue', 'devolvido') and coalesce(entregue_em, atualizado_em) < now() - interval '30 days')
      or (status in ('cancelado', 'pagamento_recusado') and atualizado_em < now() - interval '30 days')
    );
  get diagnostics n = row_count;

  -- contas sem nenhum pedido em andamento
  delete from auth.users u
  where exists (select 1 from public.pedidos p where p.cliente_id = u.id)
    and not exists (
      select 1 from public.pedidos p
      where p.cliente_id = u.id and p.dados_apagados_em is null
    );
  return n;
end $$;

revoke execute on function public.apagar_dados_pessoais_antigos() from public, anon, authenticated;
revoke execute on function public.tocar_atualizado_em() from public, anon, authenticated;

-- Agendamento diário (3h da manhã em Brasília = 06:00 UTC)
create extension if not exists pg_cron;
select cron.schedule('apagar-dados-pessoais', '0 6 * * *', 'select public.apagar_dados_pessoais_antigos()');
