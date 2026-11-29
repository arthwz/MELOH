-- Checkout Pro via Orders API: o identificador do Mercado Pago é o id da order
alter table public.pedidos rename column mp_preference_id to mp_order_id;
