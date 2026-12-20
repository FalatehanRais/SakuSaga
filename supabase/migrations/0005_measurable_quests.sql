-- ============================================================================
-- SakuSaga — quest yang bisa dihitung dari data nyata
-- Tujuan: setiap template punya sinyal di tabel transaksi / budget / setoran,
-- sehingga progres tidak perlu diisi manual. Template lama yang tidak punya
-- sinyal (cek anggaran, masak, audit langganan) dihapus.
-- ============================================================================

insert into public.quest_templates
  (id, title_id, title_en, description_id, description_en, type, target, reward_xp, reward_gold, icon)
values
  ('log_three', 'Catat 3 transaksi', 'Log 3 transactions',
   'Setiap catatan adalah serangan ke Raja Boros.', 'Every entry is a strike against the Overspend King.',
   'daily', 3, 15, 5, 'scroll'),
  ('under_daily_budget', 'Belanja hemat hari ini', 'Spend wisely today',
   'Catat pengeluaran hari ini dan totalnya tetap di bawah jatah harian.',
   'Log today''s spending and keep the total under your daily allowance.',
   'daily', 1, 25, 8, 'shield'),
  ('log_ten', 'Catat 10 transaksi', 'Log 10 transactions',
   'Sepuluh langkah kecil mengalahkan satu hari boros.',
   'Ten small steps beat one reckless day.',
   'weekly', 10, 80, 25, 'scroll'),
  ('save_ten_percent', 'Tabung 10% pemasukan', 'Save 10% of income',
   'Pindahkan koin ke peti tabungan sebelum tergoda.',
   'Move coins to the savings chest before temptation hits.',
   'weekly', 1, 100, 30, 'piggy-bank')
on conflict (id) do update set
  title_id = excluded.title_id,
  title_en = excluded.title_en,
  description_id = excluded.description_id,
  description_en = excluded.description_en,
  type = excluded.type,
  target = excluded.target,
  reward_xp = excluded.reward_xp,
  reward_gold = excluded.reward_gold,
  icon = excluded.icon;

-- Instance lama ikut terhapus lewat foreign key cascade.
delete from public.quest_templates
where id in ('no_spend_day', 'check_budget', 'cook_five', 'audit_subs');
