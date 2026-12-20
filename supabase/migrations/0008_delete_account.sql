-- ============================================================================
-- 0008_delete_account.sql
-- Hapus akun milik sendiri. Semua tabel milik pengguna (profiles, transactions,
-- companion_items, dst.) sudah `references auth.users (id) on delete cascade`,
-- jadi satu delete di auth.users membersihkan seluruh data.
-- ============================================================================

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;

  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_own_account() from public;
grant execute on function public.delete_own_account() to authenticated;
