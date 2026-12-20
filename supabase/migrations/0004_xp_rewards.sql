-- ============================================================================
-- SakuSaga — reward XP idempoten
-- Tujuan: satu reward hanya dibayar sekali per kunci, dan `total_xp`/`gold`
-- diperbarui atomik bersama catatan `xp_events`.
-- ============================================================================

-- Kunci reward hidup di metadata agar tiap sumber (transaksi, quest, boss)
-- memakai namespace sendiri tanpa menambah kolom.
create unique index if not exists xp_events_reward_key_idx
  on public.xp_events (user_id, (metadata ->> 'key'))
  where metadata ? 'key';

create or replace function public.award_xp(
  p_source text,
  p_xp integer,
  p_gold integer,
  p_key text,
  p_metadata jsonb default '{}'::jsonb
)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  inserted integer;
begin
  if auth.uid() is null then
    raise exception 'award_xp requires an authenticated user';
  end if;

  if p_key is null or length(btrim(p_key)) = 0 or length(p_key) > 200 then
    raise exception 'award_xp requires a reward key of 1-200 characters';
  end if;

  -- Nilai negatif dipakai untuk membatalkan reward, mis. transaksi dihapus.
  insert into public.xp_events (user_id, source, xp, gold, metadata)
  values (
    auth.uid(),
    p_source,
    coalesce(p_xp, 0),
    coalesce(p_gold, 0),
    coalesce(p_metadata, '{}'::jsonb) || jsonb_build_object('key', p_key)
  )
  on conflict (user_id, (metadata ->> 'key')) where metadata ? 'key' do nothing;

  get diagnostics inserted = row_count;

  if inserted = 0 then
    return false;
  end if;

  update public.profiles
  set total_xp = greatest(0, total_xp + coalesce(p_xp, 0)),
      gold = greatest(0, gold + coalesce(p_gold, 0)),
      updated_at = now()
  where id = auth.uid();

  return true;
end;
$$;

revoke execute on function public.award_xp(text, integer, integer, text, jsonb)
  from public, anon;
grant execute on function public.award_xp(text, integer, integer, text, jsonb)
  to authenticated;
