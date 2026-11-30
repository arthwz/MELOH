-- Controle dos e-mails automáticos (evita enviar o mesmo e-mail duas vezes)
alter table public.pedidos
  add column email_confirmacao_em timestamptz,
  add column email_aguardando_em timestamptz,
  add column email_envio_em timestamptz;
