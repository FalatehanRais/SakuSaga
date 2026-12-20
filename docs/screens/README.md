# docs/screens — Screenshot & wireframe

Folder ini menyimpan tangkapan layar dan wireframe SakuSaga sebagai bukti
visual dan bahan review desain. Kode tidak mengimpornya.

## Konvensi penamaan

```text
<area>-<halaman>[-<locale>][-<viewport>][-v<n>].png
```

Contoh:

```text
app-dashboard-id-desktop-v1.png
app-dashboard-en-mobile-v1.png
landing-hero-id-desktop-v1.png
auth-login-id-mobile-v1.png
```

- `area`: `landing`, `auth`, `app`, `docs`.
- `halaman`: `home`, `dashboard`, `transactions`, `budgets`, `goals`, `debts`,
  `quests`, `achievements`, `companion`, `settings`.
- `locale`: `id` atau `en`.
- `viewport`: `desktop` (1440), `tablet` (768), `mobile` (390).
- `v<n>`: nomor revisi; jangan menimpa versi lama, tambahkan revisi baru.

## Halaman yang perlu dijepret

| Area | Halaman | Catatan |
| --- | --- | --- |
| Landing | `/` | hero + preview dashboard, grid fitur, CTA |
| Auth | `/login`, `/register` | panel perkamen, banner mode demo |
| App | `/dashboard` | hero status, stat, chart, boss, quest, companion |
| App | `/transactions` | tabel + filter + ringkasan |
| App | `/budgets` | boss + daftar anggaran |
| App | `/goals` | ringkasan progres + kartu target |
| App | `/debts` | ringkasan hutang/piutang + tabel |
| App | `/quests` | quest harian & mingguan |
| App | `/achievements` | ringkasan + grid rarity |
| App | `/companion` | sprite besar + stat + toko |
| App | `/settings` | form profil + status Supabase |

Ambil versi `desktop` dan `mobile` minimal untuk landing dan dashboard.

## Cara mengambil screenshot

1. Jalankan `npm run dev`, buka <http://localhost:3000>.
2. Mode demo aktif otomatis (tanpa `.env.local`).
3. Gunakan devtools responsive atau Playwright untuk viewport tetap.
4. Simpan dengan nama sesuai konvensi di atas.

Dengan Playwright (contoh):

```ts
import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:3000/dashboard");
await page.waitForTimeout(1200);
await page.screenshot({ path: "docs/screens/app-dashboard-id-desktop-v1.png" });
await browser.close();
```

Ganti cookie `sakusaga_locale=en` bila perlu versi English.

## Checklist review visual

- [ ] Border tebal & hard shadow konsisten.
- [ ] Tidak ada sudut membulat atau shadow blur.
- [ ] Kontras teks perkamen terbaca.
- [ ] Status punya ikon/label, bukan hanya warna.
- [ ] Tata letak rapi di 390px dan 1440px.
- [ ] Font pixel hanya untuk heading/label.
