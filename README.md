# SakuSaga — Personal Finance RPG

> Pelacak keuangan pribadi yang dibungkus jadi petualangan RPG pixel-art: catat
> transaksi, kalahkan Raja Boros, selesaikan quest, dan naikkan level hero-mu.

SakuSaga — gabungan *saku* dan *saga* — menceritakan perjalanan menjaga isi saku
tetap aman. Pencatatan keuangan yang serius dipadukan dengan loop game yang
membuat menabung terasa seperti bermain. UI mengikuti estetika pixel-art RPG:
panel perkamen, papan kayu, border tebal, hard shadow, dan sprite pixel buatan
sendiri. Tersedia dalam **Bahasa Indonesia dan English**.

![Status](https://img.shields.io/badge/status-MVP%20aktif-e3ad45)
![Next.js](https://img.shields.io/badge/Next.js-15-000000)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ecf8e)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)

**Live:** <https://sakusaga-ten.vercel.app> · **Coba tanpa daftar (mode demo):**
<https://sakusaga-ten.vercel.app/demo>

---

## Daftar isi

- [Fitur](#fitur)
- [Tech stack](#tech-stack)
- [Coba tanpa setup (mode demo)](#coba-tanpa-setup-mode-demo)
- [Menghubungkan Supabase](#menghubungkan-supabase)
- [Deploy ke Vercel](#deploy-ke-vercel)
- [Struktur proyek](#struktur-proyek)
- [Status implementasi](#status-implementasi)
- [Aturan game](#aturan-game)
- [Internasionalisasi](#internasionalisasi)
- [Perintah](#perintah)
- [Dokumen](#dokumen)
- [Roadmap](#roadmap)

---

## Fitur

**Keuangan**

- Transaksi pemasukan/pengeluaran + kategori: catat, ubah, hapus, cari, filter
  tipe, dan filter periode; tersimpan di Supabase.
- Anggaran bulanan per kategori dengan status aman / mendekati batas / lewat
  batas.
- Target tabungan: buat, ubah, hapus, setor dana, progress bar, dan tenggat.
- Hutang & piutang: pembayaran bertahap; pembayaran hutang otomatis tercatat
  sebagai transaksi pengeluaran yang terhubung ke hutangnya.
- Tagihan rutin: CRUD aturan berulang, status jatuh tempo, dan tombol
  "Catat sekarang".
- Dashboard: ringkasan bulanan, grafik arus koin 14 hari, pecahan kategori,
  dan transaksi terakhir.
- Ekspor data akun (JSON) dan hapus akun permanen.

**RPG**

- XP, level, gold, dan streak harian dari aktivitas finansial yang sehat.
- Quest harian & mingguan dengan progres dihitung dari data nyata dan reward
  idempoten (tidak bisa diklaim dua kali).
- Boss battle bulanan melawan "Raja Boros" (Overspend King): HP = total
  anggaran, serangan dari hari-hari di bawah anggaran harian.
- Papan pencapaian yang dihitung dari data nyata dan persisten.
- Companion slime "Koin": mood, memberi makan (20 gold), dan toko item.
- Tema pixel-art RPG: perkamen, kayu, sprite pixel, banner, hard shadow.

**Platform**

- Bilingual Indonesia / English (cookie `sakusaga_locale`, tanpa prefix URL).
- Supabase Auth email + password, SSR session refresh, reset password.
- RLS `auth.uid() = user_id` untuk seluruh 16 tabel pengguna.
- Mode demo otomatis saat Supabase belum dikonfigurasi, plus tamu demo lewat
  `/demo` (cookie `sakusaga_demo`) yang memakai data contoh.

---

## Tech stack

| Layer      | Pilihan                                                  |
| ---------- | -------------------------------------------------------- |
| Framework  | Next.js 15 (App Router) + React 19 + TypeScript strict   |
| Styling    | Tailwind CSS v4 + shadcn/ui (Radix) yang di-theme ulang  |
| Icons      | lucide-react + sprite pixel SVG buatan sendiri           |
| Charts     | Recharts                                                 |
| Backend    | Supabase (Postgres, Auth, RLS, RPC)                      |
| Validation | Zod                                                      |
| i18n       | Dictionary bertipe + cookie locale + server action       |
| Font       | Geist Pixel (self-hosted) + Nunito via `next/font`       |
| Deploy     | Vercel-ready                                             |

---

## Coba tanpa setup (mode demo)

Prasyarat: **Node.js >= 20.19** dan npm.

```bash
npm install
npm run dev
```

Buka <http://localhost:3000>. Tanpa `.env.local`, aplikasi otomatis berjalan
dalam **mode demo** memakai data contoh:

- Landing page: `/`
- Masuk demo tamu: `/demo` (langsung ke `/dashboard`, data contoh)
- Halaman lain: `/transactions`, `/budgets`, `/goals`, `/debts`, `/recurring`,
  `/quests`, `/achievements`, `/companion`, `/settings`
- Keluar dari mode demo: `/demo/exit`

Mutasi di mode demo tidak disimpan (toast memberi tahu). Ini disengaja agar
repo bisa dijalankan dan dinilai tanpa akun Supabase.

> Catatan npm 11: `npm install` dapat menampilkan peringatan `allow-scripts`
> untuk `sharp`. Tidak masalah untuk development. Untuk optimasi gambar
> produksi lokal, jalankan `npm approve-scripts sharp` lalu install ulang.

---

## Menghubungkan Supabase

### 1. Buat project

Buat project di [supabase.com](https://supabase.com), lalu ambil dari
**Project Settings → API**:

- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Konfigurasi env

```bash
cp .env.example .env.local
```

Isi `.env.local`:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | ya | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ya | Anon/publishable key (aman di client) |
| `NEXT_PUBLIC_SITE_URL` | disarankan | Origin publik untuk metadata, sitemap, robots, OG |
| `SUPABASE_SERVICE_ROLE_KEY` | tidak | Hanya untuk script admin; **jangan pernah** dipakai di client atau di-commit |

`NEXT_PUBLIC_*` lain bisa ditambahkan bila perlu; jangan pernah menaruh
`service_role` di variabel `NEXT_PUBLIC_`.

### 3. Jalankan migrasi

Semua migrasi ada di `supabase/migrations/` (0001–0008) dan dijalankan
berurutan:

| File | Isi |
| --- | --- |
| `0001_init.sql` | 16 tabel, view `monthly_summary`, trigger `handle_new_user`, RLS + policy owner, seed quest & achievement |
| `0002_harden_functions.sql` | Kunci eksekusi RPC fungsi trigger, pin `search_path` |
| `0003_transactions_debt_link.sql` | Kolom `transactions.debt_id` agar pembayaran hutang tersinkron |
| `0004_xp_rewards.sql` | Index unik reward + RPC `award_xp` atomik/idempoten |
| `0005_measurable_quests.sql` | Quest dengan progres terukur dari data nyata |
| `0006_streak_achievements.sql` | Streak harian + achievement yang bisa dihitung |
| `0007_companion_items.sql` | Tabel `companion_items` + RPC `spend_gold` |
| `0008_delete_account.sql` | RPC `delete_own_account` (hapus akun & seluruh data) |

**Opsi A — Supabase CLI (disarankan)**

```bash
supabase link --project-ref <project-ref>
supabase db push
```

**Opsi B — SQL Editor**

Jalankan isi tiap file di SQL Editor Supabase, urut dari `0001` sampai `0008`.

### 4. Atur Auth

Di Supabase Dashboard → **Authentication**:

- Aktifkan provider **Email**.
- **URL Configuration**: `Site URL` = origin produksi
  (`https://domain-kamu.com`); tambahkan `Redirect URLs`:
  - `https://domain-kamu.com/auth/callback`
  - `https://domain-kamu.com/auth/recovery`
  - `http://localhost:3000/auth/callback` (development)
- **SMTP**: pasang custom SMTP (Resend/Brevo/SES/dll) sebelum publik. SMTP
  bawaan Supabase hanya mengirim ke alamat terdaftar pemilik project, jadi
  tamu umum tidak akan menerima email konfirmasi/reset.
- **Password security**: aktifkan *Leaked password protection* bila project
  berada di paket **Pro** ke atas (di paket Free opsi ini tidak tersedia;
  aplikasi tetap menolak password di bawah 8 karakter).

Restart `npm run dev` setelah mengubah env.

---

## Deploy ke Vercel

1. Push repo ke GitHub, lalu di [vercel.com](https://vercel.com) pilih
   **Add New → Project** dan import repo tersebut (framework Next.js terdeteksi
   otomatis).
2. Tambahkan **Environment Variables** untuk Production & Preview:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` = URL produksi Anda, mis.
     `https://nama-app.vercel.app` (wajib agar `sitemap.xml`, `robots.txt`,
     dan metadata OG tidak mengarah ke `localhost`).
3. Deploy, lalu perbarui **Site URL** dan **Redirect URLs** Supabase ke domain
   produksi (`/auth/callback`, `/auth/recovery`).
4. Uji alur nyata di domain produksi: daftar → konfirmasi email → login → catat
   transaksi → lupa password → reset → ekspor data → hapus akun.

Tidak ada build step khusus; `npm run build` sudah dipakai Vercel secara default.
`vercel.json` mengunci Vercel Functions ke region `sin1` (Singapura) agar dekat
dengan pengguna Indonesia dan proyek Supabase (`ap-southeast-1`).

---

## Struktur proyek

```text
.
├─ app/
│  ├─ (auth)/                 # login, register, forgot-password, reset-password
│  ├─ (app)/                  # halaman setelah login (AppShell)
│  │  ├─ layout.tsx           # guard auth Supabase + fallback demo
│  │  ├─ dashboard/ transactions/ budgets/ goals/ debts/
│  │  ├─ recurring/ quests/ achievements/ companion/
│  │  └─ settings/            # profil, ekspor data (export/route.ts), hapus akun
│  ├─ actions/                # server action lintas fitur (locale, profil, akun)
│  ├─ auth/callback/          # code exchange Supabase
│  ├─ auth/recovery/          # callback tautan reset password
│  ├─ demo/                   # masuk (route.ts) & keluar (exit/route.ts) mode demo
│  ├─ privacy/                # kebijakan privasi publik
│  ├─ opengraph-image.tsx     # OG image 1200×630
│  ├─ robots.ts / sitemap.ts
│  ├─ globals.css             # SEMUA token & kelas tema pixel-art
│  └─ error.tsx               # error boundary aplikasi
├─ components/
│  ├─ auth/ budgets/ companion/ dashboard/ debts/ goals/ landing/
│  ├─ layout/ pixel/ recurring/ settings/ transactions/
│  └─ ui/                     # komponen shadcn/ui (jangan diedit struktural)
├─ lib/
│  ├─ data/                   # query Supabase per domain + mock.ts (mode demo)
│  ├─ game/                   # xp.ts, boss.ts — rumus murni
│  ├─ i18n/                   # config, id.ts, en.ts, server.ts
│  ├─ supabase/               # client, server, middleware, config
│  ├─ demo.ts                 # cek cookie sakusaga_demo
│  ├─ date-range.ts / format.ts / utils.ts
│  └─ types/finance.ts        # tipe domain
├─ supabase/migrations/       # 0001_init … 0008_delete_account
├─ public/
│  ├─ logo.svg
│  └─ fonts/geist-pixel-latin.woff2
├─ docs/screens/              # panduan screenshot
├─ middleware.ts              # refresh sesi + guard route
├─ PRD.md / DESIGN.md / AGENTS.md / README.md
```

---

## Status implementasi

| Area | Status | Catatan |
| --- | --- | --- |
| Design system & landing | ✅ | Token pixel-art, landing editorial (intro singkat yang bisa dilewati, hero 3D preview, entrance hero bertahap setelah intro, scroll reveal `data-reveal`, ambient pause offscreen/hover/tab, bento fitur, sticky how-it-works, micro-animation hover), header solid, toggle bahasa di mobile, responsive 360–1280, OG image, sitemap, robots |
| Dashboard & halaman UI | ✅ | Dashboard, transaksi, anggaran, target, hutang, rutin, quest, pencapaian, companion |
| i18n ID/EN | ✅ | Dictionary bertipe; `en.ts` wajib memenuhi `Dictionary` |
| Auth email/password | ✅ | Register, login, callback, lupa/reset password |
| Skema database + RLS | ✅ | 16 tabel, trigger `handle_new_user`, RPC `award_xp`, `spend_gold`, `delete_own_account` |
| Transaksi | ✅ | CRUD, cari/filter, rentang tanggal, empty state terarah |
| Anggaran & bos bulanan | ✅ | CRUD per kategori, HP bos, klaim reward idempoten |
| Target tabungan | ✅ | CRUD + setor dana |
| Hutang & piutang | ✅ | CRUD + pembayaran terhubung ke transaksi |
| Tagihan rutin | ✅ | CRUD + catat sekarang |
| XP / quest / streak / achievement | ✅ | Reward idempoten via `xp_events`; progres dari data nyata |
| Companion | ✅ | Feeding (20 gold) + toko item lewat RPC `spend_gold` |
| Privasi & data | ✅ | Halaman `/privacy`, ekspor JSON `/settings/export`, hapus akun |
| Mode demo tamu | ✅ | `/demo`, `/demo/exit`, cookie `sakusaga_demo` |

Belum ada pengujian otomatis (unit/E2E) di repo. Alur utama sudah diuji manual
di production memakai akun sementara (login, transaksi, anggaran, target +
setoran, hutang + bayar, tagihan rutin + catat sekarang, klaim quest, beri makan
companion, simpan profil, ekspor JSON, hapus akun); pengujian otomatis tetap
disarankan untuk perubahan berikutnya.

---

## Aturan game

**XP**

```text
xpToNextLevel(level) = 100 + (level - 1) × 50
```

Level tidak disimpan; dihitung dari `profiles.total_xp` via `getXpProgress()`.

**Reward dasar** (`lib/game/xp.ts`)

| Aksi | XP | Gold |
| --- | --- | --- |
| Catat transaksi | 10 | 2 |
| 3 transaksi dalam sehari | 15 | 5 |
| Di bawah anggaran harian | 25 | 8 |
| Quest harian | 30 | 10 |
| Quest mingguan | 80 | 25 |
| Kalahkan bos bulanan | 500 | 150 |

**Boss bulanan**

- `maxHp` = total anggaran bulan itu; `dailyDamage = maxHp / jumlah hari`.
- Hari "good day" bila pengeluaran ≤ jatah harian.
- Damage = `dailyDamage × goodDays`; sisa HP = `maxHp − damage`.
- Boss "enraged" saat HP ≤ 20%; menang di akhir bulan bila HP > 0.

**Quest & companion**

- Quest harian reset tengah malam waktu lokal; mingguan mengikuti awal minggu.
- Klaim tersimpan di `user_quests`; reward masuk `xp_events` dengan kunci unik
  (`quest:<id>`, `boss:<bulan>`, `budget-day:<tanggal>`, dll).
- Memberi makan companion biaya 20 gold; item toko dibeli lewat RPC `spend_gold`
  agar saldo tidak bisa minus.

---

## Internasionalisasi

- Locale disimpan di cookie `sakusaga_locale` (`id` | `en`); diubah lewat
  server action `setLocaleAction` (`app/actions/locale.ts`).
- Semua copy UI wajib ada di **kedua** dictionary: `lib/i18n/id.ts` dan
  `lib/i18n/en.ts`. `en.ts` bertipe `Dictionary` sehingga key yang hilang gagal
  typecheck.
- Format uang/tanggal selalu lewat `lib/format.ts` (`formatCurrency`,
  `formatDate`, `localized`) — jangan hardcode `Rp` atau nama bulan.

---

## Perintah

```bash
npm run dev        # development (Turbopack)
npm run build      # production build
npm run start      # jalankan hasil build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

Sebelum merge/PR, jalankan:

```bash
npm run typecheck && npm run lint && npm run build
```

---

## Dokumen

- [PRD.md](PRD.md) — masalah, persona, scope MVP, spesifikasi fitur, metrik.
- [DESIGN.md](DESIGN.md) — arah seni, token warna, tipografi, komponen, aksesibilitas.
- [AGENTS.md](AGENTS.md) — konvensi kerja untuk kontributor & AI agent.
- [docs/screens/README.md](docs/screens/README.md) — panduan menyimpan screenshot.

---

## Roadmap

1. **Cron penutupan hari** — bonus anggaran harian, reset quest, dan rollover
   bos saat ini dibayar lazy ketika transaksi berikutnya dicatat.
2. **Notifikasi achievement** — toast saat pencapaian pertama kali terbuka.
3. **Ekspor data lengkap** — pagination bila data per tabel melewati 1.000 baris.
4. **Laporan** — ekspor CSV, rincian per kategori, tren bulanan.
5. **PWA & mobile** — installable, offline read-only.
6. **Sosial/leaderboard** — opsional, privasi default tertutup.

---

Dibuat untuk para petualang dompet. SakuSaga adalah alat edukasi, bukan
penasihat keuangan.
