-- ============================================================================
-- 0007_companion_items.sql
-- Toko companion: item yang sudah dibeli disimpan per pengguna, dan pembayaran
-- gold lewat satu RPC supaya saldo tidak bisa minus saat dua permintaan
-- berjalan bersamaan.
-- ============================================================================

create table if not exists public.companion_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  item_id text not null,
  price integer not null check (price > 0),
  purchased_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

alter table public.companion_items enable row level security;

drop policy if exists "companion_items_select_own" on public.companion_items;
drop policy if exists "companion_items_insert_own" on public.companion_items;
drop policy if exists "companion_items_delete_own" on public.companion_items;

create policy "companion_items_select_own" on public.companion_items
  for select using (auth.uid() = user_id);
create policy "companion_items_insert_own" on public.companion_items
  for insert with check (auth.uid() = user_id);
create policy "companion_items_delete_own" on public.companion_items
  for delete using (auth.uid() = user_id);

grant select, insert, delete on public.companion_items to authenticated;

-- Atomic gold payment: returns false when the balance is not enough, so the
-- caller never has to read-then-write the balance itself.
create or replace function public.spend_gold(p_amount integer)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null or p_amount is null or p_amount <= 0 then
    return false;
  end if;

  update public.profiles
     set gold = gold - p_amount,
         updated_at = now()
   where id = v_user
     and gold >= p_amount;

  return found;
end;
$$;

revoke all on function public.spend_gold(integer) from public;
grant execute on function public.spend_gold(integer) to authenticated;
