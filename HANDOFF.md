# HANDOFF.md — SakuSaga

> Dibaca pertama kali oleh model/agent baru. 5 menit baca = tidak perlu
> menebak-nebak. Dokumen sumber kebenaran tetap: [AGENTS.md](AGENTS.md)
> (kontrak kerja), [PRD.md](PRD.md) (produk), [DESIGN.md](DESIGN.md) (visual),
> [README.md](README.md) (fitur + status). File ini hanya merangkum kondisi
> **saat ini** dan cara kerja yang sudah terbukti di repo.

Terakhir diperbarui: 2026-12-14.

## 1. Apa ini

Pelacak keuangan pribadi bergaya RPG pixel-art: catat transaksi, patuhi anggaran
(bos bulanan), selesaikan quest, naikkan level hero. Next.js 15 App Router +
React 19 + TypeScript strict, Tailwind v4 + shadcn yang di-theme ulang
(parchment/wood pixel panel), Supabase (Postgres + Auth + RLS), i18n ID/EN
berbasis cookie.

Repo **belum** `git init` — tidak ada history untuk dirujuk, jangan mengandalkan
`git diff`.

## 2. Status terverifikasi (2026-12-14)

| Gerbang | Hasil |
| --- | --- |
| `npm run typecheck` | lulus |
| `npm run lint` | lulus |
| `npm run build` | lulus (webpack) |

Sudah jalan dengan data nyata: auth, transaksi (CRUD + filter periode),
anggaran + HP bos, target tabungan + setoran, hutang/piutang (bayar hutang =
transaksi pengeluaran yang terhubung), ringkasan & grafik 14 hari, profil &
companion, XP/gold saat mencatat transaksi dan membayar hutang (`award_xp`,
idempoten), bonus 3 transaksi/hari, bonus hari di bawah anggaran harian (dibayar
lazy saat transaksi dicatat), streak harian, quest harian/mingguan
(progress dari data nyata + klaim idempoten), boss bulanan (baris
`boss_battles` otomatis dibuat, klaim reward idempoten via `boss:<bulan>`), dan
papan pencapaian yang dihitung dari data nyata dan dipersist ke
`user_achievements` (unlock tidak pernah dicabut).

Masih **belum teruji**: semua alur tulis (klaim quest, feeding, recurring,
klaim boss, toko item, simpan profil, loop email reset password) belum pernah
diklik dengan sesi login. Reset password sudah ada kodenya (`/forgot-password`
→ `/auth/recovery` → `/reset-password`), tinggal diuji pengiriman emailnya
(SMTP bawaan Supabase terbatas — untuk publik wajib SMTP sendiri).
**Belum nyata**: energy/bond companion statis (tanpa decay/level), mata uang
terkunci IDR. Hapus akun + ekspor data + halaman privasi sudah ada
(`delete_own_account` RPC di `0008_delete_account.sql`, `/settings/export`,
`/privacy`) — klik hapus akun dengan login belum diuji. Mode demo tamu berjalan
via cookie `sakusaga_demo` (`/demo`, cek `isDemoMode()` di `lib/demo.ts`);
angka memakai Geist Pixel self-hosted (`public/fonts/geist-pixel-latin.woff2`,
`--font-number` di `app/globals.css`).
Lihat `README.md` § Status implementasi.

## 3. Peta cepat

```text
app/(app)/<fitur>/page.tsx   server component; ambil data lewat lib/data/<domain>.ts
app/actions/<domain>.ts      server action: "use server" + Zod + revalidatePath
lib/data/<domain>.ts         query Supabase; fallback mock bila env kosong
lib/game/{xp,boss}.ts        rumus murni, tanpa React, tanpa Supabase
lib/i18n/{id,en}.ts          dictionary bertipe (en wajib memenuhi tipe id)
components/<fitur>/          komponen milik satu fitur
components/ui/               shadcn — jangan diedit struktural, override di globals.css
supabase/migrations/         0001 init, 0002 harden, 0003 transaksi↔hutang,
                             0004 reward XP, 0005 quest terukur, 0006 streak,
                             0007 item companion + spend_gold
```

Data flow yang dipakai di seluruh repo (tiru ini, jangan bikin pola baru):

```text
page.tsx (server) → lib/data/<domain>.ts → supabase/server.ts (createClient)
page.tsx → client component → server action (app/actions/<domain>.ts) → revalidatePath
```

Semua pembacaan data & mutasi dijaga `!isSupabaseConfigured || isDemoMode()`
(`lib/demo.ts`) dan jatuh ke `lib/data/mock.ts` bila env kosong atau cookie
demo tamu terpasang. **Jangan hapus fallback demo** — tanpa itu repo tidak
bisa dijalankan tanpa setup dan tombol demo di landing tidak berfungsi.

## 4. Aturan yang paling sering dilanggar

1. **i18n:** setiap string UI harus ada di `lib/i18n/id.ts` **dan** `en.ts`.
   Jangan hardcode "Rp", nama bulan, atau teks Indonesia. Uang/tanggal lewat
   `lib/format.ts`.
2. **Warna & bentuk:** hanya token (`bg-parchment`, `text-gold`,
   `border-pixel-shadow`), radius 0–2px, hard shadow (`shadow-pixel`), heading
   `font-heading`. Tidak ada hex acak, tidak ada blur shadow.
3. **Uang** = `numeric(14,2)` di DB, `Number()` saat dibaca, jangan float.
4. **Tabel baru** wajib RLS `auth.uid() = user_id` + policy owner, dan migrasi
   baru (`0004_*.sql`), jangan edit migrasi lama.
5. **XP hanya untuk perilaku sehat** (mencatat, patuh anggaran, konsistensi).
   Reward harus idempoten (kunci unik di `xp_events.metadata`). Rumus di
   `lib/game/`, jangan disalin ke komponen.
6. **Aksi tanpa backend** pakai `DemoButton` (toast), bukan tombol mati.

## 5. Pekerjaan berikutnya (urutan yang masuk akal)

0. Uji dengan sesi login: hapus akun + unduh ekspor `/settings/export` dan
   pastikan data benar-benar terhapus dari Supabase.
1. Penutupan hari via cron/edge function: bonus "di bawah anggaran harian"
   sekarang dibayar lazy saat transaksi dicatat (kunci `budget-day:<tanggal>`).
   Cron bisa memanggil jalur yang sama agar reward tidak menunggu log berikutnya.
2. Notifikasi achievement: `unlocked_at` sekarang dipersist ke
   `user_achievements` saat papan dibuka, tapi belum ada toast/notifikasi saat
   pertama terbuka. Langkah berikutnya: bandingkan `unlocked_at` baru vs lama di
   server action yang menutup hari.
3. Uji end-to-end dengan sesi login: klaim quest, feeding companion, "Catat
   sekarang" recurring, klaim reward boss, papan achievement, dan loop reset
   password via email (butuh SMTP test).
4. Baru setelah itu: perapian copy, aksesibilitas, dan uji 360px.

## 6. Jebakan lingkungan (Windows)

- File `.npmrc` global berisi `allow-scripts` yang memblokir postinstall
  shadcn/create-next-app. Jangan ubah config global — arahkan
  `npm_config_userconfig` ke `.npmrc` sementara yang kosong.
- `npm run dev` memakai Turbopack; `npm run build` memakai webpack. Jangan
  ganti tanpa alasan.
- `.next/`, `next-env.d.ts`, `*.tsbuildinfo`, `graphify-out/` adalah artefak.
- `graphify-out/` menyimpan knowledge graph kode (669 node / 2.224 edge) dan
  `graph.json` siap di-query via skill graphify.

## 7. Alur kerja untuk model berikutnya

1. Baca file ini → `AGENTS.md` §4–8 → file fitur yang disentuh.
2. Cari pola yang sudah ada (`grep` domain yang sama) sebelum menulis helper
   baru. Data layer + server action + Zod biasanya sudah ada contohnya.
3. Ubah sesedikit mungkin, tapi lengkapi caller/i18n/tipe yang ikut berubah.
4. Sebelum menyatakan selesai: `npm run typecheck && npm run lint && npm run build`
   harus lulus. Jangan `any`, `ts-ignore`, atau mematikan aturan lint.
5. Perbarui `README.md` § Status implementasi bila status fitur berubah, dan
   perbarui file ini bila arsitektur/pola berubah.

Catatan keakuratan: `AGENTS.md` §1 sudah diperbarui mengikuti kondisi nyata
(2026-12-14). Selebihnya AGENTS.md masih akurat.
