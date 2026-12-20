-- ============================================================================
-- SakuSaga — harden helper functions
-- Addresses Supabase security linter:
--   0028/0029 (SECURITY DEFINER function callable via RPC)
--   0011 (mutable search_path)
-- ============================================================================

-- Trigger functions are not meant to be called through PostgREST RPC.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Pin search_path on the updated_at trigger helper.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
