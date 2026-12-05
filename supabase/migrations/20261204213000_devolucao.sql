-- Pedido de devolução/troca feito pela cliente na página do pedido (Decreto 7.962/2013, art. 5º)
alter table public.pedidos
  add column devolucao_pedida_em timestamptz,
  add column devolucao_tipo text check (devolucao_tipo in ('arrependimento', 'troca')),
  add column devolucao_mensagem text check (char_length(devolucao_mensagem) <= 1000);

-- a mensagem da cliente também é apagada na limpeza de dados pessoais
create or replace function public.apagar_dados_pessoais_antigos() returns integer
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  update public.pedidos set
    email = null, nome = null, celular = null, cpf = null,
    rua = null, numero_endereco = null, complemento = null, bairro = null,
    devolucao_mensagem = null,
    dados_apagados_em = now()
  where dados_apagados_em is null
    and (
      (status in ('entregue', 'devolvido') and coalesce(entregue_em, atualizado_em) < now() - interval '30 days')
      or (status in ('cancelado', 'pagamento_recusado') and atualizado_em < now() - interval '30 days')
    );
  get diagnostics n = row_count;

  delete from auth.users u
  where exists (select 1 from public.pedidos p where p.cliente_id = u.id)
    and not exists (
      select 1 from public.pedidos p
      where p.cliente_id = u.id and p.dados_apagados_em is null
    );
  return n;
end;
$$;
