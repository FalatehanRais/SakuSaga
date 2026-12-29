# PRD — SakuSaga

**SakuSaga — pelacak keuangan pribadi dengan gimmick RPG Adventure**

| Field | Value |
| --- | --- |
| Status | Draft v0.1 (MVP scaffold) |
| Tanggal | Desember 2026 |
| Pemilik | Pemilik proyek |
| Platform | Web (responsive), deploy Vercel |
| Bahasa | Indonesia & English |

---

## 1. Ringkasan

SakuSaga (saku + saga) adalah pelacak keuangan pribadi yang membungkus pencatatan
pemasukan/pengeluaran dalam loop game RPG. Nama ini merangkum cerita panjang
menjaga isi saku tetap aman. Pengguna memiliki hero, XP, level, gold, quest, bos
bulanan, achievement, dan companion. Semua progres game berasal dari perilaku
finansial nyata — bukan dari bermain mini-game terpisah.

Kalimat posisi:

> "Aplikasi keuangan yang membuatmu ingin kembali setiap hari, karena menabung
> terasa seperti menaikkan level karakter."

---

## 2. Masalah & peluang

### Masalah

1. Aplikasi keuangan konvensional terasa seperti spreadsheet: benar, tetapi
   membosankan dan mudah ditinggalkan.
2. Pengguna muda sering gagal konsisten mencatat karena tidak ada umpan balik
   cepat.
3. Anggaran terasa abstrak; pengguna tidak merasakan konsekuensi sampai akhir
   bulan.
4. Konten edukasi keuangan sering menggurui, bukan memotivasi.

### Peluang

- Gamifikasi ringan (streak, quest, boss) terbukti meningkatkan retensi pada
  aplikasi habit, tetapi masih jarang diterapkan dengan rasa "game" yang
  sungguhan.
- Estetika pixel-art RPG punya niche loyal, mudah dibedakan di pasar, dan
  sangat cocok untuk sistem progres.
- Data finansial personal adalah data sensitif; pendekatan lokal/demo-first
  membangun kepercayaan sebelum meminta integrasi bank.

### Nilai unik

- **Rasa game, bukan sekadar badge.** Boss punya HP, quest punya klaim reward,
  companion punya mood.
- **Konsekuensi finansial nyata.** Overspending melemahkan progres; hemat
  memperkuat hero.
- **Bilingual & lokal.** Format Rupiah, bahasa Indonesia natural, siap English.

---

## 3. Tujuan & non-tujuan

### Tujuan MVP

1. Pengguna dapat mencatat transaksi, mengatur anggaran, target tabungan, dan
   hutang/piutang.
2. Setiap aksi finansial yang sehat memberi umpan balik game (XP/gold/quest).
3. Pengguna merasakan satu loop harian yang jelas: catat → serang bos →
   selesaikan quest → naik level.
4. UI dapat dipercaya sebagai aplikasi keuangan: angka jelas, status terbaca,
   aksesibel, dan responsif.
5. Fondasi teknis aman: auth, RLS, validasi, dan pemisahan data per pengguna.

### Non-tujuan MVP

- Integrasi bank / open finance / scraping.
- Multi-currency dan kurs otomatis.
- Investasi, kripto, dan pajak.
- Fitur sosial, leaderboard publik, atau transaksi antar pengguna.
- Reward uang nyata atau monetisasi.
- Aplikasi native iOS/Android (PWA menyusul).
- OCR struk dan AI categorization (kandidat fase berikutnya).

---

## 4. Persona

### P1 — "Arka", 24, pekerja kantoran awal

- Penghasilan bulanan tetap, pengeluaran didominasi makan, transport, hiburan.
- Pernah mencoba spreadsheet, berhenti setelah 2 minggu.
- Suka game mobile dan visual yang menarik.
- Butuh: pencatatan super cepat, gambaran sisa budget, alasan untuk kembali.

### P2 — "Nadia", 29, freelancer

- Pemasukan tidak tetap, punya piutang klien dan target tabungan.
- Butuh: rekap arus kas, pelacakan hutang/piutang, target dengan tenggat.

### P3 — "Bagas", 21, mahasiswa

- Budget ketat, sering "boncos" di akhir bulan.
- Butuh: gamifikasi yang memotivasi, pengingat tagihan, bahasa yang santai.

---

## 5. Prinsip produk

1. **Kejelasan dulu, dekorasi kemudian.** Angka, status, dan aksi utama harus
   terbaca dalam 2 detik. Pixel-art tidak boleh mengorbankan keterbacaan.
2. **Satu loop, banyak alasan kembali.** Daily quest, streak, dan boss adalah
   alasan harian; laporan dan target adalah alasan mingguan/bulanan.
3. **Jujur soal uang.** Tidak ada angka palsu di produksi. Mode demo selalu
   diberi label jelas.
4. **Reward tidak boleh mendorong perilaku buruk.** XP tidak diberikan untuk
   belanja; reward diberikan untuk pencatatan, kepatuhan, dan konsistensi.
5. **Privasi default.** Data hanya untuk pemilik akun; RLS di semua tabel.

---

## 6. Scope MVP

| Modul | Prioritas | Status UI | Status data |
| --- | --- | --- | --- |
| Landing & auth | P0 | ✅ | 🟡 butuh env |
| Dashboard | P0 | ✅ | ✅ agregasi nyata |
| Transaksi + kategori | P0 | ✅ | ✅ CRUD nyata |
| Anggaran bulanan | P0 | ✅ | ✅ CRUD nyata |
| Laporan/chart | P1 | ✅ | ✅ agregasi nyata |
| Target tabungan | P1 | ✅ | ✅ CRUD nyata |
| Hutang & piutang | P1 | ✅ | ✅ CRUD nyata |
| Transaksi berulang | P2 | ✅ | ✅ skema + CRUD |
| Quest harian/mingguan | P1 | ✅ | ✅ data nyata + klaim |
| Boss battle | P1 | ✅ | ✅ persist + klaim |
| Achievement | P2 | ✅ | ✅ data nyata + persist |
| Companion | P2 | ✅ | ✅ feed + toko item |
| Bilingual ID/EN | P0 | ✅ | ✅ |
| RLS & keamanan | P0 | — | ✅ migrasi |

---

## 7. Alur utama

### 7.1 Onboarding

1. Pengguna membuka landing, melihat hero dan preview dashboard.
2. Klik "Mulai Petualangan" → register (nama hero, email, password).
3. Email dikonfirmasi (opsional di dev).
4. Trigger database membuat profil, companion, 8 kategori default, dan quest
   periode berjalan.
5. Pengguna masuk ke dashboard dan diminta mencatat transaksi pertama.
6. Setelah transaksi pertama: +XP, +gold, achievement "Langkah Pertama".

### 7.2 Loop harian

1. Buka dashboard → lihat sisa anggaran dan HP bos.
2. Catat transaksi (target < 15 detik).
3. Klaim quest yang selesai.
4. Jaga pengeluaran di bawah jatah harian untuk menyerang bos.
5. Menjaga streak tetap hidup.

### 7.3 Loop bulanan

1. Awal bulan: set anggaran per kategori, boss baru muncul.
2. Sepanjang bulan: damage boss bertambah setiap hari yang aman.
3. Akhir bulan: jika HP bos habis / bulan selesai dengan HP > 0 → menang,
   dapat reward besar.
4. Evaluasi laporan, sesuaikan anggaran bulan berikutnya.

---

## 8. Spesifikasi fitur

### 8.1 Auth & profil

- Email + password via Supabase Auth.
- Register menyimpan `display_name` di metadata; trigger membuat profil.
- Session di-refresh middleware; route aplikasi dilindungi. Verifikasi sesi
  memakai klaim JWT (verifikasi lokal via JWKS untuk signing key asimetris,
  fallback server Auth untuk simetris) dan di-cache per request agar tidak ada
  panggilan Auth berulang saat render/navigasi.
- Halaman login/register menampilkan mode demo jika Supabase belum dikonfigurasi.
- Reset password: `/forgot-password` mengirim tautan, tautan mendarat di
  `/auth/recovery` (tukar kode → session), lalu `/reset-password` menyimpan
  password baru. Email selalu dijawab dengan pesan yang sama agar tidak bocor.
- Profil berisi nama, avatar, locale, currency, XP, gold, streak.

**Acceptance criteria**

- Pengguna anonim tidak bisa membuka `/dashboard` saat Supabase aktif.
- Pengguna login diarahkan dari `/login` ke `/dashboard`.
- Sign out menghapus session dan kembali ke landing.
- Data pengguna A tidak pernah terbaca oleh pengguna B (diuji via RLS).
- Tautan reset yang kedaluwarsa/terpakai diarahkan ke `/forgot-password?expired=1`.
- Error server menampilkan `app/error.tsx` dengan tombol coba lagi, bukan layar default Next.

### 8.2 Transaksi

- Field: tipe (income/expense), jumlah, catatan, kategori, tanggal.
- Daftar dapat dicari berdasarkan catatan dan difilter tipe.
- Ringkasan total masuk, keluar, dan arus kas bulan berjalan.
- Jumlah selalu > 0; format Rupiah tanpa desimal.

**Acceptance criteria**

- Transaksi baru langsung memengaruhi ringkasan dan anggaran kategori.
- Filter "Pemasukan"/"Pengeluaran" hanya menampilkan tipe terkait.
- Pencarian tidak case-sensitive.
- Data kosong menampilkan empty state yang jelas.

### 8.3 Anggaran

- Anggaran per kategori per bulan (unik: user + kategori + bulan).
- Status: aman (<85%), hampir penuh (85–99%), lewat batas (≥100%).
- Total anggaran, sisa, dan jatah harian ditampilkan.
- Jatah harian = sisa anggaran / hari tersisa.
- Terpakai = seluruh pengeluaran bulan berjalan (termasuk kategori tanpa
  anggaran, mis. pembayaran hutang); sisa = total anggaran - terpakai. Angka ini
  memakai definisi pengeluaran yang sama dengan damage bos dan dashboard.

**Acceptance criteria**

- Bar status berubah warna sesuai ambang.
- Kategori tanpa transaksi tetap tampil dengan 0%.
- Anggaran tidak bisa negatif; bulan selalu awal bulan.

### 8.4 Target tabungan

- Field: nama, target, terkumpul, tenggat, ikon, status.
- Progress bar, sisa, dan persentase.
- Kontribusi disimpan terpisah (`goal_contributions`) untuk audit.

**Acceptance criteria**

- Target > 0; terkumpul tidak negatif.
- Target tercapai → status bisa menjadi completed.
- Deadline ditampilkan dalam locale aktif.

### 8.5 Hutang & piutang

- Dua arah: payable (aku berhutang) dan receivable (orang berhutang).
- Field: nama pihak, jumlah, terbayar, tenggat, catatan, status.
- Ringkasan posisi bersih = piutang − hutang.

**Acceptance criteria**

- Sisa = jumlah − terbayar, tidak negatif.
- Status settled menyembunyikan item dari ringkasan aktif.
- Posisi bersih bisa positif atau negatif dengan label jelas.

### 8.6 Quest

- Template global (harian/mingguan) + instance per pengguna per periode.
- Field: progress, target, reward XP, reward gold, klaim.
- Quest selesai tetapi belum diklaim tetap bisa diklaim pada periode itu.
- Progress dihitung dari data nyata (jumlah catatan, pengeluaran vs jatah
  harian, setoran target), bukan diisi manual. Template yang tidak punya sinyal
  dihapus di migrasi `0005`.
- Instance periode dibuat saat peta quest dibuka; reset otomatis lewat cron/edge
  function menyusul.

**Acceptance criteria**

- Tombol klaim hanya aktif saat progress ≥ target.
- Klaim hanya sekali per periode.
- Reward masuk ke XP/gold secara atomik dan tercatat di `xp_events`.

### 8.7 Boss battle

- Satu boss per pengguna per bulan.
- HP = total anggaran; damage harian = HP / jumlah hari.
- Hari aman = pengeluaran harian ≤ jatah harian.
- Di bawah 20% HP → status enraged (visual kartu berubah).
- Akhir bulan: menang jika HP > 0, kalah jika habis sebelum akhir bulan.

**Acceptance criteria**

- Angka HP, damage, dan hari tersisa konsisten dengan formula.
- Perubahan anggaran mid-month memicu recalculation (fase persistence).
- Reward boss hanya bisa diklaim sekali. Baris `boss_battles` dibuat otomatis
  saat anggaran ditetapkan; status berubah menjadi `defeated` saat HP ≤ 0.
- Klaim reward memakai `award_xp` dengan kunci `boss:<bulan>` untuk idempotensi.

### 8.8 Achievement

- Definisi global; progres per pengguna.
- Progres dihitung dari data nyata: jumlah catatan, gold, level, streak, total
  tabungan, dan jumlah bulan yang selesai di bawah anggaran. Achievement tanpa
  sumber data (boss belum dipersist, jajan tidak bisa diamati) dihapus di
  migrasi `0006`.
- Rarity: common, rare, epic, legendary.
- Progres ditampilkan bahkan saat terkunci.
- Achievement terbuka saat progres ≥ target.
- Progres dan `unlocked_at` dipersist ke `user_achievements` saat papan
  dibuka; achievement yang sudah terbuka tidak pernah terkunci lagi walau gold
  dibelanjakan atau tabungan ditarik.

### 8.9 Companion

- Satu companion per pengguna (slime default).
- Stat: mood, energy, bond (0–100), level.
- Memberi makan: biaya 20 gold, menaikkan mood sementara.
- Item kosmetik dibeli dengan gold; tidak memengaruhi uang nyata.
- Kepemilikan item disimpan di `companion_items` (satu baris per item), harga
  hanya ada di server (`lib/companion.ts`), dan pembayaran memakai RPC
  `spend_gold` yang atomik sehingga gold tidak bisa minus.

**Acceptance criteria**

- Gold tidak bisa negatif saat membeli/memberi makan.
- Mood/energy selalu 0–100.
- Item yang sudah dimiliki tidak bisa dibeli ulang.

### 8.10 Laporan

- Grafik 14 hari: pengeluaran (bar) + pemasukan (line).
- Breakdown kategori teratas bulan berjalan.
- Ringkasan bulanan: saldo, pemasukan, pengeluaran, tabungan.

### 8.11 i18n

- Toggle ID/EN di header, sidebar, dan pengaturan.
- Preferensi disimpan di cookie; SSR langsung memakai locale yang benar.
- Format angka, mata uang, dan tanggal mengikuti locale.
- Semua copy di kedua dictionary; tidak ada string campuran yang tidak sengaja.

---

## 9. Sistem game

### 9.1 XP & level

```text
xpToNextLevel(level) = 100 + (level - 1) × 50
getXpProgress(totalXp) → { level, current, required, percent }
```

Level tidak disimpan; diturunkan dari total XP agar tidak ada data ganda.

### 9.2 Reward

| Aksi | XP | Gold |
| --- | ---: | ---: |
| Catat transaksi | 10 | 2 |
| 3 transaksi/hari | 15 | 5 |
| Hari di bawah budget | 25 | 8 |
| Quest harian | 30 | 10 |
| Quest mingguan | 80 | 25 |
| Boss bulanan | 500 | 150 |

Konstanta berada di `lib/game/xp.ts`.

Reward "hari di bawah budget" dibayar **lazy** saat transaksi berikutnya dicatat
(belum ada cron): setiap hari tertutup dalam 7 hari terakhir yang punya minimal
satu transaksi dan total pengeluarannya ≤ jatah harian dibayar sekali dengan
kunci `budget-day:<tanggal>`. Hari tanpa catatan tidak dihitung, dan klaim
ulang mustahil karena `award_xp` idempoten.

### 9.3 Streak

- Bertambah jika pengguna melakukan aksi bermakna pada hari itu (catat
  transaksi atau klaim quest).
- Reset jika satu hari terlewat.
- Milestone 7, 30, 100 hari memberi achievement.
- Streak tidak boleh dihitung dari membuka aplikasi saja.

### 9.4 Anti-abuse

- XP diberikan sekali per aksi (idempotency key di `xp_events.metadata`).
- Tidak ada XP untuk mengedit/menghapus transaksi.
- Transaksi bernilai sangat kecil tetap sah, tetapi tidak bisa dipecah untuk
  farming quest (target quest dihitung per hari, bukan per baris tak terbatas).
- Klaim quest dan reward boss memakai transaksi database.

---

## 10. Data model

Sumber kebenaran: `supabase/migrations/0001_init.sql`.

| Tabel | Fungsi |
| --- | --- |
| `profiles` | profil hero, XP, gold, streak, locale |
| `categories` | kategori income/expense milik pengguna |
| `transactions` | transaksi keuangan |
| `budgets` | anggaran kategori per bulan |
| `goals` / `goal_contributions` | target tabungan dan setorannya |
| `debts` | hutang & piutang |
| `recurring_rules` | transaksi berulang/tagihan |
| `quest_templates` / `user_quests` | definisi & instance quest |
| `achievements` / `user_achievements` | definisi & progres achievement |
| `companions` | state companion |
| `companion_items` | item toko yang sudah dibeli |
| `boss_battles` | state boss per bulan |
| `xp_events` | ledger XP/gold untuk audit |

Semua tabel pengguna memakai `user_id` (kecuali `profiles` dan `companions`
memakai primary key user) dengan RLS `auth.uid() = user_id`.

---

## 11. Non-functional requirements

- **Performance:** LCP landing < 2.5s pada 4G; dashboard < 3s; bundle chart
  dimuat dinamis setelah panel dashboard tampil (client component). Vercel
  Functions dikunci di `sin1` (`vercel.json`) agar dekat pengguna Indonesia dan
  proyek Supabase (ap-southeast-1); navigasi memakai prefetch penuh saat hover
  dan router cache 30 detik untuk halaman dinamis.
- **Security:** RLS aktif; service role tidak pernah di client; validasi Zod di
  server action; cookie session httpOnly dari Supabase.
- **Accessibility:** target WCAG 2.1 AA; kontras teks perkamen minimal 4.5:1;
  fokus terlihat; status tidak hanya lewat warna; hormati
  `prefers-reduced-motion`.
- **Responsive:** 360px–1440px; sidebar menjadi sheet di mobile; tabel Scroll
  horizontal.
- **Reliability:** angka uang memakai `numeric(14,2)`; format tanpa pembulatan
  yang menyesatkan.
- **Privacy:** tidak ada analytics pihak ketiga pada MVP; data demo jelas
  dilabeli.

---

## 12. Metrik keberhasilan

| Metrik | Target awal |
| --- | --- |
| Activation (transaksi pertama < 10 menit) | ≥ 60% |
| D7 retention | ≥ 25% |
| Quest harian diklaim / DAU | ≥ 40% |
| Pengguna dengan ≥ 10 transaksi/bulan | ≥ 50% |
| Budget adherence (bulan di bawah anggaran) | ≥ 55% |
| Waktu catat transaksi | < 15 detik |

---

## 13. Risiko & mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Gamifikasi terasa memaksa | Pengguna bosan | Quest singkat, reward jelas, bisa diabaikan tanpa merusak fungsi keuangan |
| Pixel-art mengganggu keterbacaan | Churn | Uji kontras, batasi font pixel untuk heading, body Nunito |
| Data sensitif bocor | Fatal | RLS, review policy, tidak menyimpan service role di client |
| Terlalu banyak fitur di MVP | Telat rilis | Fokus P0: transaksi, anggaran, quest, auth; fitur lain bertahap |
| Angka tidak konsisten antara UI dan DB | Kepercayaan turun | Satu sumber kalkulasi di `lib/game` + query agregat |
| Boss membingungkan | Fitur diabaikan | Copy jelas "HP = sisa anggaran", tooltip, battle log |

---

## 14. Roadmap

**Fase 1 — MVP (sekarang)**

- Design system, landing, auth, seluruh layar demo.
- Skema database + RLS + seed.
- CRUD transaksi & anggaran nyata.
- XP/quest/boss dihitung dari data nyata.

**Fase 2 — Habit loop**

- Recurring bills + reminder.
- Reset quest otomatis (cron).
- Onboarding interaktif.
- Laporan periode + export CSV.

**Fase 3 — Delight**

- Item & kustomisasi companion.
- Seasonal event.
- PWA offline read-only.
- Widget ringkasan.

**Fase 4 — Ekspansi (opsional)**

- Multi-currency.
- Import CSV bank.
- AI categorization dengan opt-in.
- Leaderboard privat antar teman.

---

## 15. Pertanyaan terbuka

1. Apakah streak dihitung dari transaksi saja, atau termasuk membuka dashboard?
2. Apakah boss kalah jika overspend sekali, atau hanya kehilangan damage hari itu?
3. Berapa lama retensi data demo sebelum dihapus?
4. Apakah pengguna boleh membuat kategori custom di MVP?
5. Apakah companion perlu bisa "mati" karena mood rendah? (Disarankan tidak,
   agar tidak menghukum pengguna.)
6. Prioritas berikutnya: CRUD nyata atau polish onboarding?
