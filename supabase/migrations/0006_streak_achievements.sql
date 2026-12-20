-- ============================================================================
-- SakuSaga — streak dari aksi bermakna + pencapaian yang bisa dihitung
-- Tujuan: `award_xp` (dipanggil untuk catat transaksi, bayar hutang, bonus
-- harian, dan klaim quest) juga merawat streak harian. Pencapaian yang tidak
-- punya sinyal data dihapus supaya papan pencapaian tidak menampilkan progres
-- palsu.
-- ============================================================================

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

  -- Streak hanya naik untuk reward positif, sekali per hari. Pembatalan
  -- (p_xp < 0) tidak dihitung sebagai aktivitas.
  update public.profiles
  set total_xp = greatest(0, total_xp + coalesce(p_xp, 0)),
      gold = greatest(0, gold + coalesce(p_gold, 0)),
      streak_count = case
        when coalesce(p_xp, 0) > 0 and last_active_on is distinct from current_date
          then case
            when last_active_on = current_date - 1 then streak_count + 1
            else 1
          end
        else streak_count
      end,
      last_active_on = case
        when coalesce(p_xp, 0) > 0 then current_date
        else last_active_on
      end,
      updated_at = now()
  where id = auth.uid();

  return true;
end;
$$;

revoke execute on function public.award_xp(text, integer, integer, text, jsonb)
  from public, anon;
grant execute on function public.award_xp(text, integer, integer, text, jsonb)
  to authenticated;

-- Pencapaian "Pembunuh Bos" dan "Tanpa Jajan 7 Hari" tidak punya data sumber
-- (boss belum dipersist, jajan tidak bisa diamati), jadi dihapus.
delete from public.achievements
where id in ('boss_slayer', 'no_takeout_7');
