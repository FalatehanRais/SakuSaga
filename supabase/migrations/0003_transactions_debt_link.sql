-- ============================================================================
-- SakuSaga — hubungkan transaksi pembayaran hutang ke catatan hutangnya
-- Tujuan: mengubah atau menghapus transaksi pembayaran ikut menyesuaikan
-- `debts.paid_amount` dan statusnya, bukan menjadi catatan lepas.
-- ============================================================================

alter table public.transactions
  add column if not exists debt_id uuid
    references public.debts (id) on delete set null;

create index if not exists transactions_debt_id_idx
  on public.transactions (debt_id)
  where debt_id is not null;

-- Satu transaksi hanya boleh menunjuk hutang milik pengguna yang sama,
-- supaya klien tidak bisa menyambungkan ledger-nya ke hutang orang lain.
create or replace function public.check_transaction_debt_owner()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.debt_id is not null and not exists (
    select 1
    from public.debts d
    where d.id = new.debt_id
      and d.user_id = new.user_id
  ) then
    raise exception 'transaction debt_id must belong to the same user';
  end if;
  return new;
end;
$$;

revoke execute on function public.check_transaction_debt_owner()
  from public, anon, authenticated;

drop trigger if exists transactions_debt_owner on public.transactions;
create trigger transactions_debt_owner
  before insert or update of debt_id, user_id on public.transactions
  for each row execute function public.check_transaction_debt_owner();

-- Backfill transaksi pembayaran lama, hanya bila pasangannya tunggal dan
-- jelas (deskripsi mengikuti pola "Bayar hutang — Nama" / "Debt payment — Nama").
with matches as (
  select
    t.id as transaction_id,
    (array_agg(d.id))[1] as debt_id,
    count(*) as matched
  from public.transactions t
  join public.debts d
    on d.user_id = t.user_id
   and (
     t.description = 'Bayar hutang — ' || d.counterparty
     or t.description = 'Debt payment — ' || d.counterparty
   )
  where t.debt_id is null
    and t.type = 'expense'
    and t.amount <= d.paid_amount
  group by t.id
  having count(*) = 1
)
update public.transactions t
set debt_id = m.debt_id
from matches m
where t.id = m.transaction_id;
