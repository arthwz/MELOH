-- Registros de acesso a aplicações (Marco Civil da Internet, art. 15): data/hora, IP e ação, por 6 meses.
create table public.registros_acesso (
  id     bigint generated always as identity primary key,
  em     timestamptz not null default now(),
  ip     text not null,
  acao   text not null check (char_length(acao) <= 40)
);
create index registros_acesso_em_idx on public.registros_acesso (em);
alter table public.registros_acesso enable row level security;
-- sem políticas: só o servidor (service role) lê e grava.

select cron.schedule('apagar-registros-acesso', '15 6 * * *',
  $$delete from public.registros_acesso where em < now() - interval '6 months'$$);
