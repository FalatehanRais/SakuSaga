# AGENTS.md — Panduan kontributor & AI agent

Dokumen ini adalah kontrak kerja untuk siapa pun (manusia atau agent) yang
mengubah kode SakuSaga. Baca juga [PRD.md](PRD.md) dan [DESIGN.md](DESIGN.md).

---

## 1. Ringkasan proyek

SakuSaga = pelacak keuangan pribadi bergaya RPG pixel-art.

- **Framework:** Next.js 15 App Router, React 19, TypeScript strict.
- **Styling:** Tailwind CSS v4 + shadcn/ui yang di-theme ulang.
- **Backend:** Supabase (Postgres + Auth + RLS).
- **i18n:** dictionary bertipe, cookie `sakusaga_locale` (`id` | `en`).
- **Data:** query Supabase nyata lewat `lib/data/<domain>.ts`; `lib/data/mock.ts`
  hanya dipakai mode demo (env kosong atau cookie demo tamu `/demo`).

---

## 2. Perintah

```bash
npm run dev        # dev server (Turbopack)
npm run build      # production build (webpack)
npm run start      # jalankan build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

**Gerbang wajib sebelum menyerahkan pekerjaan:**

```bash
npm run typecheck && npm run lint && npm run build
```

Jangan menyatakan selesai jika salah satu gagal. Perbaiki akar masalah, jangan
menonaktifkan aturan lint atau menambahkan `any`/`ts-ignore` untuk melewatinya.

---

## 3. Struktur folder

```text
app/
  (auth)/           # login, register, forgot-password, reset-password
  auth/callback/    # callback Supabase (code exchange)
  auth/recovery/    # callback tautan reset password
  demo/             # masuk/keluar mode demo tamu (cookie sakusaga_demo)
  privacy/          # halaman kebijakan privasi publik
  (app)/            # halaman setelah login, memakai AppShell
    layout.tsx      # guard auth Supabase + demo fallback
    dashboard/ transactions/ budgets/ goals/ debts/
    quests/ achievements/ companion/ settings/
  actions/          # server action lintas fitur (locale, profil)
  error.tsx         # error boundary aplikasi
  globals.css       # SEMUA token & kelas tema
  layout.tsx        # font, Toaster, metadata
  page.tsx          # landing page
components/
  ui/               # shadcn (jangan ubah strukturnya, override via CSS)
  layout/ auth/ dashboard/ landing/ pixel/ budgets/ transactions/ settings/
lib/
  data/mock.ts      # data demo bilingual
  game/             # xp.ts, boss.ts (pure functions)
  i18n/             # config, id.ts, en.ts, server.ts
  supabase/         # client, server, middleware, config
  types/finance.ts  # tipe domain
  format.ts         # formatCurrency / formatDate / localized
supabase/migrations/0001_init.sql
docs/screens/       # screenshot & wireframe
```

Aturan penempatan:

- Halaman baru → `app/(app)/<fitur>/page.tsx` bila butuh shell & auth.
- Komponen khusus satu fitur → `components/<fitur>/`.
- Komponen lintas fitur → `components/` root (`page-header`, `demo-button`).
- Logika murni (tanpa React) → `lib/game/` atau `lib/`.
- Jangan menaruh data mock baru di dalam komponen; tambahkan ke `mock.ts`.

---

## 4. Konvensi TypeScript

- `strict` aktif. Hindari `any`; gunakan `unknown` + penyempitan.
- Tipe domain di `lib/types/finance.ts`. Tipe bersama baru → tambahkan di sana.
- Data bilingual memakai `Localized = { id: string; en: string }`.
- Gunakan `satisfies` untuk objek konfigurasi agar literal tetap sempit.
- Import absolut via alias `@/…`. Urutkan: `next` → library eksternal →
  `@/components` → `@/lib` → tipe.
- Server component adalah default. Tambahkan `"use client"` hanya bila butuh
  state, event, atau API browser.

---

## 5. Aturan i18n (penting)

1. **Semua** string yang terlihat pengguna wajib ada di
   `lib/i18n/id.ts` **dan** `lib/i18n/en.ts`.
2. `en.ts` bertipe `Dictionary` (dari `id.ts`). Menambah key hanya di satu
   file akan gagal typecheck — ini disengaja.
3. Jangan hardcode "Rp", nama bulan, atau teks Indonesia di JSX. Gunakan
   `formatCurrency(value, locale)`, `formatDate(...)`, `localized(text, locale)`.
4. Halaman server: `const { locale, t } = await getI18n()`.
5. `generateMetadata` juga memakai `getI18n()` untuk judul yang diterjemahkan.
6. Locale diubah lewat server action `setLocaleAction` di `app/actions/locale.ts`
   (menulis cookie + `revalidatePath`).

Nada copy mengikuti DESIGN.md §9: ramah, sedikit dramatis, tidak menggurui.

---

## 6. Aturan UI & styling

- **Selalu** pakai token warna (`bg-parchment`, `text-gold`, `border-pixel-shadow`)
  — bukan hex acak di komponen.
- Radius 0–2px. Hard shadow (`shadow-pixel`, `shadow-pixel-sm`,
  `shadow-pixel-lg`). Jangan pakai blur shadow standar.
- Panel: `.pixel-panel` (perkamen, konten), `.pixel-panel-dark` (kayu, meta),
  `.pixel-panel-teal` (hero/companion).
- Heading memakai `font-heading` (Pixelify Sans). Body tetap Nunito.
- Komponen `ui/*` sudah di-override global di `globals.css`
  (`[data-slot="button"]`, dll). Ubah tampilan lewat CSS layer itu atau
  className, bukan mengedit file shadcn secara struktural.
- Ikon fungsional: `lucide-react`. Elemen game: `PixelSprite`.
- Responsif wajib: uji 360px, 768px, 1280px. Tabel dibungkus `overflow-x-auto`.
- Aksi yang belum punya backend memakai `DemoButton` (toast), bukan tombol mati.
- Tambahkan animasi hanya jika menghormati `prefers-reduced-motion` (sudah
  diatur global untuk animasi theme).

Checklist visual lengkap ada di DESIGN.md §11.

---

## 7. Data & Supabase

- Skema: `supabase/migrations/0001_init.sql`. Perubahan skema = file migrasi
  baru (`0002_*.sql`), jangan mengedit migrasi yang sudah dijalankan.
- Semua tabel milik pengguna memakai `user_id` + RLS `auth.uid() = user_id`.
  Tabel baru **wajib** mengaktifkan RLS dan policy owner.
- `profiles` dan `companions` memakai primary key `auth.users.id`.
- Uang memakai `numeric(14,2)`; jangan pakai float.
- Trigger `handle_new_user` membuat profil, companion, kategori default, dan
  quest periode berjalan. Jangan menduplikasi logika ini di aplikasi.
- Server action/route yang menulis data harus memvalidasi input dengan Zod.
- Service role key hanya untuk script admin; jangan pernah di client.
- Mode demo: bila `NEXT_PUBLIC_SUPABASE_URL`/`ANON_KEY` kosong,
  `isSupabaseConfigured` false dan app memakai mock. Jangan menghapus fallback
  ini — penting agar repo bisa dijalankan tanpa setup.
- Tamu juga bisa masuk mode demo saat Supabase terkonfigurasi lewat `/demo`
  (cookie `sakusaga_demo`, dicek `isDemoMode()` di `lib/demo.ts`): data layer
  membaca mock dan mutasi menjadi no-op bertanda `demo`. Keluar lewat
  `/demo/exit`; user yang login selalu dikeluarkan dari mode demo oleh
  middleware dan saat sign-in/sign-up berhasil.

Saat menghubungkan data nyata, buat `lib/data/<domain>.ts` berisi query server,
lalu ganti import `lib/data/mock` di halaman. Halaman sudah server component
sehingga perubahan terisolasi.

---

## 8. Sistem game

- XP/level, reward, dan boss adalah pure function di `lib/game/`. Jangan
  menduplikasi rumus di komponen.
- Level dihitung dari `profiles.total_xp` (`getXpProgress`), tidak disimpan.
- XP hanya untuk perilaku sehat: mencatat, patuh anggaran, konsistensi.
  **Jangan** memberi XP untuk belanja atau membuka aplikasi.
- Reward quest/boss harus idempoten; catat di `xp_events` dengan kunci unik di
  `metadata` agar tidak bisa diklaim dua kali.
- Boss: HP = total anggaran; damage harian = HP / jumlah hari; hari aman
  menambah damage.

---

## 9. Jebakan lingkungan (Windows + npm)

- File `C:\Users\teanr\.npmrc` berisi `allow-scripts` yang memblokir postinstall
  shadcn/create-next-app (`EALLOWSCRIPTS`). **Jangan** mengubah config global
  pengguna. Untuk perintah install/init, arahkan `npm_config_userconfig` ke
  file `.npmrc` sementara yang kosong.
- `npm run build` memakai webpack (lebih stabil di repo ini). Dev memakai
  `--turbopack`; jangan mengubah script build tanpa alasan kuat.
- `shadcn` v4 mengimpor `cn` dari paket `cn`; pertahankan pola yang ada.
- `next-env.d.ts` dan `*.tsbuildinfo` adalah artefak — jangan diedit manual.

---

## 10. Git & commit

- Repo saat ini belum di-`git init`. Bila menginisialisasi, gunakan `.gitignore`
  yang ada (`.env*` diabaikan, `.env.example` dikecualikan).
- Satu commit = satu perubahan bermakna. Format pesan:

```text
feat(dashboard): add boss battle card
fix(i18n): translate debts empty state
docs: add design tokens reference
```

- Jangan meng-commit `.env.local`, kunci, atau `node_modules`.
- Jangan memaksa push atau menulis ulang history tanpa persetujuan.

---

## 11. Definition of done

Sebuah perubahan dianggap selesai bila:

- [ ] `npm run typecheck`, `npm run lint`, `npm run build` lulus.
- [ ] Tidak ada string UI di luar dictionary ID/EN.
- [ ] Format uang/tanggal lewat `lib/format.ts`.
- [ ] Responsif di 360px & desktop; status tidak hanya warna.
- [ ] RLS dimasukkan bila menambah tabel.
- [ ] Teks dokumentasi diperbarui bila perilaku berubah.
- [ ] Tidak ada `console.log` sisa atau kode mati.
