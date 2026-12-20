-- ============================================================================
-- SakuSaga — initial schema
-- Target: Supabase Postgres (run in SQL editor or via `supabase db push`)
-- ============================================================================

-- ---------- Enums (text + checks keep migrations easy to evolve) ----------
-- transaction_type: income | expense
-- goal_status: active | completed | archived
-- debt_direction: payable | receivable
-- debt_status: active | settled
-- quest_type: daily | weekly
-- frequency: daily | weekly | monthly | yearly
-- rarity: common | rare | epic | legendary
-- boss_status: active | defeated | failed

-- ============================================================================
-- 1. Core tables
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Adventurer',
  avatar_url text,
  locale text not null default 'id' check (locale in ('id', 'en')),
  currency text not null default 'IDR',
  total_xp integer not null default 0 check (total_xp >= 0),
  gold integer not null default 0 check (gold >= 0),
  streak_count integer not null default 0 check (streak_count >= 0),
  last_active_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  name_en text,
  icon text not null default 'coins',
  color text not null default '#e3ad45',
  type text not null default 'expense' check (type in ('income', 'expense')),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  type text not null check (type in ('income', 'expense')),
  amount numeric(14, 2) not null check (amount > 0),
  description text not null,
  note text,
  occurred_on date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  month date not null,
  amount numeric(14, 2) not null check (amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, category_id, month),
  check (date_trunc('month', month) = month)
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  target_amount numeric(14, 2) not null check (target_amount > 0),
  saved_amount numeric(14, 2) not null default 0 check (saved_amount >= 0),
  deadline date,
  icon text not null default 'shield',
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.goal_contributions (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  amount numeric(14, 2) not null check (amount > 0),
  note text,
  contributed_on date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  counterparty text not null,
  direction text not null check (direction in ('payable', 'receivable')),
  amount numeric(14, 2) not null check (amount > 0),
  paid_amount numeric(14, 2) not null default 0 check (paid_amount >= 0),
  due_date date,
  note text,
  status text not null default 'active' check (status in ('active', 'settled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recurring_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  type text not null check (type in ('income', 'expense')),
  amount numeric(14, 2) not null check (amount > 0),
  description text not null,
  frequency text not null check (frequency in ('daily', 'weekly', 'monthly', 'yearly')),
  next_run_on date not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- RPG tables ----------

create table if not exists public.quest_templates (
  id text primary key,
  title_id text not null,
  title_en text not null,
  description_id text not null,
  description_en text not null,
  type text not null check (type in ('daily', 'weekly')),
  target integer not null check (target > 0),
  reward_xp integer not null default 0,
  reward_gold integer not null default 0,
  icon text not null default 'scroll'
);

create table if not exists public.user_quests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  template_id text not null references public.quest_templates (id) on delete cascade,
  period_start date not null,
  expires_on date not null,
  progress integer not null default 0 check (progress >= 0),
  claimed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, template_id, period_start)
);

create table if not exists public.achievements (
  id text primary key,
  name_id text not null,
  name_en text not null,
  description_id text not null,
  description_en text not null,
  icon text not null default 'star',
  rarity text not null default 'common' check (rarity in ('common', 'rare', 'epic', 'legendary')),
  target integer not null default 1 check (target > 0),
  sort_order integer not null default 0
);

create table if not exists public.user_achievements (
  user_id uuid not null references auth.users (id) on delete cascade,
  achievement_id text not null references public.achievements (id) on delete cascade,
  progress integer not null default 0 check (progress >= 0),
  unlocked_at timestamptz,
  primary key (user_id, achievement_id)
);

create table if not exists public.companions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null default 'Koin',
  species text not null default 'slime' check (species in ('slime', 'cat', 'dragon')),
  level integer not null default 1 check (level >= 1),
  mood integer not null default 80 check (mood between 0 and 100),
  energy integer not null default 80 check (energy between 0 and 100),
  bond integer not null default 0 check (bond between 0 and 100),
  last_fed_at timestamptz,
  equipped_item text,
  updated_at timestamptz not null default now()
);

create table if not exists public.boss_battles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  month date not null,
  max_hp numeric(14, 2) not null check (max_hp >= 0),
  hp numeric(14, 2) not null check (hp >= 0),
  status text not null default 'active' check (status in ('active', 'defeated', 'failed')),
  reward_claimed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, month),
  check (date_trunc('month', month) = month)
);

create table if not exists public.xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  source text not null,
  xp integer not null default 0,
  gold integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 2. Indexes
-- ============================================================================

create index if not exists transactions_user_date_idx
  on public.transactions (user_id, occurred_on desc);
create index if not exists transactions_category_idx
  on public.transactions (category_id);
create index if not exists budgets_user_month_idx
  on public.budgets (user_id, month desc);
create index if not exists goals_user_status_idx
  on public.goals (user_id, status);
create index if not exists debts_user_status_idx
  on public.debts (user_id, status);
create index if not exists user_quests_user_period_idx
  on public.user_quests (user_id, period_start desc);
create index if not exists xp_events_user_created_idx
  on public.xp_events (user_id, created_at desc);

-- ============================================================================
-- 3. Views
-- ============================================================================

create or replace view public.monthly_summary
with (security_invoker = true)
as
select
  t.user_id,
  date_trunc('month', t.occurred_on)::date as month,
  coalesce(sum(t.amount) filter (where t.type = 'income'), 0) as income,
  coalesce(sum(t.amount) filter (where t.type = 'expense'), 0) as expense,
  coalesce(sum(t.amount) filter (where t.type = 'income'), 0)
    - coalesce(sum(t.amount) filter (where t.type = 'expense'), 0) as balance
from public.transactions t
group by t.user_id, date_trunc('month', t.occurred_on)::date;

-- ============================================================================
-- 4. Triggers
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists budgets_set_updated_at on public.budgets;
create trigger budgets_set_updated_at
  before update on public.budgets
  for each row execute function public.set_updated_at();

drop trigger if exists goals_set_updated_at on public.goals;
create trigger goals_set_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

drop trigger if exists debts_set_updated_at on public.debts;
create trigger debts_set_updated_at
  before update on public.debts
  for each row execute function public.set_updated_at();

drop trigger if exists companions_set_updated_at on public.companions;
create trigger companions_set_updated_at
  before update on public.companions
  for each row execute function public.set_updated_at();

-- Create a profile, companion, default categories and the first quest set
-- whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  display_name text;
begin
  display_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    split_part(coalesce(new.email, 'adventurer@example.com'), '@', 1),
    'Adventurer'
  );

  insert into public.profiles (id, display_name)
  values (new.id, display_name)
  on conflict (id) do nothing;

  insert into public.companions (user_id, name)
  values (new.id, 'Koin')
  on conflict (user_id) do nothing;

  insert into public.categories (user_id, name, name_en, icon, color, type, is_default)
  values
    (new.id, 'Makan & Minum', 'Food & Drink', 'utensils', '#d06a4f', 'expense', true),
    (new.id, 'Transportasi', 'Transport', 'transport', '#4f93b8', 'expense', true),
    (new.id, 'Tempat Tinggal', 'Housing', 'home', '#e3ad45', 'expense', true),
    (new.id, 'Hiburan', 'Entertainment', 'gamepad', '#9a7cc0', 'expense', true),
    (new.id, 'Kesehatan', 'Health', 'heart', '#8fa94e', 'expense', true),
    (new.id, 'Belanja', 'Shopping', 'shopping', '#d98b4f', 'expense', true),
    (new.id, 'Gaji', 'Salary', 'briefcase', '#5fc4bf', 'income', true),
    (new.id, 'Freelance', 'Freelance', 'zap', '#7fb6d9', 'income', true)
  on conflict (user_id, name) do nothing;

  insert into public.user_quests (user_id, template_id, period_start, expires_on)
  select
    new.id,
    t.id,
    case
      when t.type = 'daily' then current_date
      else date_trunc('week', current_date)::date
    end,
    case
      when t.type = 'daily' then current_date + 1
      else date_trunc('week', current_date)::date + 7
    end
  from public.quest_templates t
  on conflict (user_id, template_id, period_start) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 5. Row Level Security
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.quest_templates enable row level security;
alter table public.achievements enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "quest_templates_read" on public.quest_templates
  for select using (true);
create policy "achievements_read" on public.achievements
  for select using (true);

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'categories',
    'transactions',
    'budgets',
    'goals',
    'goal_contributions',
    'debts',
    'recurring_rules',
    'user_quests',
    'user_achievements',
    'companions',
    'boss_battles',
    'xp_events'
  ]
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format(
      'create policy %I on public.%I for select using (auth.uid() = user_id)',
      table_name || '_select_own', table_name
    );
    execute format(
      'create policy %I on public.%I for insert with check (auth.uid() = user_id)',
      table_name || '_insert_own', table_name
    );
    execute format(
      'create policy %I on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id)',
      table_name || '_update_own', table_name
    );
    execute format(
      'create policy %I on public.%I for delete using (auth.uid() = user_id)',
      table_name || '_delete_own', table_name
    );
  end loop;
end;
$$;

-- ============================================================================
-- 6. Grants
-- ============================================================================

grant usage on schema public to anon, authenticated;
grant select on public.quest_templates, public.achievements to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.monthly_summary to authenticated;

-- ============================================================================
-- 7. Seed: quest templates
-- ============================================================================

insert into public.quest_templates
  (id, title_id, title_en, description_id, description_en, type, target, reward_xp, reward_gold, icon)
values
  ('log_three', 'Catat 3 transaksi', 'Log 3 transactions',
   'Setiap catatan adalah serangan ke Raja Boros.', 'Every entry is a strike against the Overspend King.',
   'daily', 3, 15, 5, 'scroll'),
  ('no_spend_day', 'Hemat hari ini', 'Save today',
   'Tidak ada jajan impulsif sampai matahari terbenam.', 'No impulse purchases until sunset.',
   'daily', 1, 30, 10, 'shield'),
  ('check_budget', 'Cek anggaran', 'Check your budget',
   'Buka papan anggaran dan pastikan semuanya aman.', 'Open the budget board and make sure everything is safe.',
   'daily', 1, 10, 5, 'coins'),
  ('cook_five', 'Masak 5 kali', 'Cook 5 times',
   'Pedang terbaik adalah dapur sendiri.', 'The best sword is your own kitchen.',
   'weekly', 5, 80, 25, 'utensils'),
  ('save_ten_percent', 'Tabung 10% pemasukan', 'Save 10% of income',
   'Pindahkan koin ke peti tabungan sebelum tergoda.', 'Move coins to the savings chest before temptation hits.',
   'weekly', 1, 100, 30, 'piggy-bank'),
  ('audit_subs', 'Audit langganan', 'Audit subscriptions',
   'Cek langganan yang tidak terpakai dan hentikan.', 'Review unused subscriptions and cancel them.',
   'weekly', 1, 40, 15, 'search')
on conflict (id) do nothing;

-- ============================================================================
-- 8. Seed: achievements
-- ============================================================================

insert into public.achievements
  (id, name_id, name_en, description_id, description_en, icon, rarity, target, sort_order)
values
  ('first_steps', 'Langkah Pertama', 'First Steps',
   'Catat transaksi pertamamu.', 'Log your first transaction.',
   'star', 'common', 1, 10),
  ('streak_7', 'Streak 7 Hari', '7-Day Streak',
   'Catat aktivitas 7 hari berturut-turut.', 'Stay active 7 days in a row.',
   'flame', 'rare', 7, 20),
  ('coin_collector', 'Kolektor Koin', 'Coin Collector',
   'Kumpulkan 1.000 gold.', 'Collect 1,000 gold.',
   'coins', 'common', 1000, 30),
  ('boss_slayer', 'Pembunuh Bos', 'Boss Slayer',
   'Kalahkan Raja Boros satu kali.', 'Defeat the Overspend King once.',
   'swords', 'epic', 1, 40),
  ('save_10m', 'Tabungan 10 Juta', '10 Million Saved',
   'Kumpulkan tabungan 10 juta rupiah.', 'Save 10 million rupiah.',
   'piggy-bank', 'rare', 10000000, 50),
  ('no_takeout_7', 'Tanpa Jajan 7 Hari', 'No Takeout 7 Days',
   'Tahan godaan jajan selama 7 hari.', 'Resist takeout for 7 days.',
   'shield', 'common', 7, 60),
  ('budget_hero', 'Pahlawan Anggaran', 'Budget Hero',
   'Selesaikan 3 bulan di bawah anggaran.', 'Finish 3 months under budget.',
   'trophy', 'epic', 3, 70),
  ('level_10', 'Level 10', 'Level 10',
   'Naikkan hero-mu ke Level 10.', 'Raise your hero to Level 10.',
   'crown', 'epic', 10, 80)
on conflict (id) do nothing;
