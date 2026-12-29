# DESIGN.md — SakuSaga

Panduan visual dan komponen. Sumber kebenaran implementasi ada di
[`app/globals.css`](app/globals.css); dokumen ini menjelaskan *mengapa* dan
*bagaimana* memakainya agar halaman baru tetap konsisten.

---

## 1. Arah seni

**"Buku Petualangan Dompet"** — perkamen di atas meja kayu gelap, ditemani
papan anggaran bergaya game 16-bit. Semua elemen terasa seperti diukir: border
tebal, sudut tajam, hard shadow, dan tekstur titik-titik.

Referensi rasa:

- Menu inventory game RPG SNES/Game Boy.
- Papan pengumuman desa (quest board) dengan pita merah.
- Buku catatan kulit dengan halaman perkamen.

Yang **bukan** tujuan: neon cyberpunk, glassmorphism, gradien lembut ala SaaS,
ilustrasi vector modern, atau skeuomorphism realistis.

### Prinsip visual

1. **Keras, bukan lembut.** Sudut 0–2px. Tidak ada `border-radius` besar.
   Bayangan selalu solid (`box-shadow` tanpa blur).
2. **Panel punya hierarki.** Perkamen = konten utama; kayu gelap = panel
   sekunder/meta; teal = aksen hero/companion.
3. **Warna status selalu konsisten** (lihat §3) dan tidak pernah hanya warna —
   selalu ada ikon atau label.
4. **Teks tetap juara.** Font pixel hanya untuk heading/label; body pakai
   Nunito agar angka dan paragraf mudah dibaca.
5. **Animasi berkarakter, bukan berlebihan.** Gerak `steps()` untuk tombol,
   float/bob lambat untuk sprite, hormati `prefers-reduced-motion`.

---

## 2. Tipografi

| Peran | Font | Pemakaian |
| --- | --- | --- |
| Display / heading | **Pixelify Sans** (`--font-pixel`, `font-heading`) | h1–h4, tombol, label chip, angka statistik, nama panel |
| Body / UI | **Nunito** (`--font-body`, `font-sans`) | paragraf, tabel, input, deskripsi |
| Mono / log | `--font-mono` → Pixelify Sans | potongan kode di halaman pengaturan |

Skala yang dipakai:

```text
hero heading   text-3xl → text-5xl        (landing)
page title     text-xl  → text-2xl        (PageHeader)
panel title    text-sm  / text-xs         font-heading
body           text-sm  / text-xs
caption        text-[0.6rem] / text-[0.55rem]  + uppercase tracking-wider
```

Aturan:

- Heading memakai `font-heading`, huruf kapital untuk label pendek.
- Jangan menaruh paragraf panjang dengan font pixel.
- Angka uang boleh memakai `font-heading` agar terasa seperti counter game.
- Letter-spacing label kecil: `tracking-wider` (0.05–0.1em).

---

## 3. Palet warna

Token didefinisikan di `:root` (`app/globals.css`) lalu diekspos ke Tailwind
lewat `@theme inline` sebagai `--color-*`.

### Permukaan

| Token | Hex | Fungsi |
| --- | --- | --- |
| `background` | `#221913` | Latar halaman (kayu sangat gelap) |
| `foreground` | `#f3e4c5` | Teks utama di latar gelap |
| `card` / `wood` | `#3b2a20` | Panel kayu |
| `wood-light` | `#4c3627` | Highlight panel kayu |
| `wood-dark` | `#2a1d16` | Sidebar, inset, chip |
| `parchment` | `#f0ddb7` | Panel perkamen utama |
| `parchment-deep` | `#e3cba0` | Variasi perkamen |
| `parchment-ink` | `#46301f` | Teks diatas perkamen |
| `parchment-muted` | `#775a40` | Teks sekunder di perkamen |
| `pixel-shadow` | `#130d09` | Border & hard shadow |

### Aksen & status

| Token | Hex | Arti |
| --- | --- | --- |
| `gold` | `#e3ad45` | Aksi utama, reward, XP level-up, coin |
| `gold-bright` | `#f6d070` | Highlight tombol primary |
| `xp` | `#5fc4bf` | Progres XP |
| `hp` | `#cf563e` | HP bos, pengeluaran, bahaya (angka besar di latar gelap atau di atas perkamen) |
| `hp-bright` | `#f08a72` | Teks bahaya kecil di atas kayu gelap (rasio ≥ 4.5:1) |
| `success` | `#8fa94e` | Aman, lunas, pemasukan |
| `info` | `#4f93b8` | Netral informatif |
| `arcane` (`purple`) | `#9a7cc0` | Rarity epic, elemen sihir |
| `destructive` | `#c9553d` | Hapus, error, lewat anggaran |

### Warna chart

`chart-1..5` = gold, teal, coral, olive, purple. Urutan ini menjaga grafik
tetap terbaca di atas kayu gelap.

### Aturan kontras

- Teks body di atas `parchment` memakai `parchment-ink`, bukan `foreground`.
- Teks di atas `wood`/`background` memakai `foreground` atau
  `muted-foreground`; jangan pakai `parchment-ink`.
- Status wajib disertai ikon/label (misal "Aman" + ikon perisai), bukan hanya
  merah/hijau.
- Target minimal WCAG AA (4.5:1) untuk teks body.

---

## 4. Bentuk, border, dan bayangan

```text
border-radius       0–2px (token radius dipaksa 0)
border standar      2–3px solid var(--pixel-shadow)
hard shadow         shadow-pixel   4px 4px 0 0 #130d09
hard shadow kecil   shadow-pixel-sm
hard shadow besar   shadow-pixel-lg
inset               inset 2px 2px 0 rgba(0,0,0,.5)
```

Jangan mencampur `shadow-lg`/blur Tailwind biasa dengan tema ini. Gunakan
`shadow-pixel*` atau `box-shadow` solid.

---

## 5. Komponen kelas (dari `globals.css`)

### Panel

| Kelas | Tampilan | Pakai untuk |
| --- | --- | --- |
| `.pixel-panel` | Perkamen, border gelap, teks coklat | Konten utama, tabel, form, kartu statistik di terang |
| `.pixel-panel-dark` | Kayu gelap bertekstur | Panel meta, ringkasan musim, kartu info gelap |
| `.pixel-panel-teal` | Teal bertekstur | Hero companion, kartu spesial |
| `.pixel-panel-3d` | Tambahan bayangan bertingkat `5px + 10px` | Panel utama/hero agar terasa tebal; tetap tanpa blur |
| `.pixel-inset` | Cekung gelap | Progress track, area log |
| `.pixel-inset-parchment` | Cekung terang | Sub-blok di dalam perkamen |

### Banner / pita

`.banner`, `.banner-red`, `.banner-teal` — judul dengan tepi miring
(`clip-path`), untuk header section ala papan pengumuman. `.banner-red`
dipakai untuk boss/bahaya.

### Bar progres

```html
<div class="xp-track"><div class="xp-fill" style="width: 62%"></div></div>
<div class="hp-track"><div class="hp-fill" style="width: 35%"></div></div>
```

- `xp-track`/`xp-fill` = biru-teal bergaris.
- `hp-track`/`hp-fill` = merah bergaris.
- Track selalu border 3px + inset shadow.

### Chip

`.pixel-chip` = label kecil berbingkai (mis. `SEASON 01`, `+120 XP`, `LV 7`).
Gunakan `text-gold`, `text-xp`, `text-hp` untuk variasi semantik.

### Dekoratif

| Kelas | Efek |
| --- | --- |
| `.pixel-grid-bg` | Grid 32px samar (section gelap) |
| `.scanlines` | Overlay garis CRT halus |
| `.text-pixel-shadow` | Bayangan teks solid |
| `.text-gold-glow` | Glow emas lembut (dipakai hemat) |
| `.pixel-underline` | Garis putus-putus emas di bawah teks |
| `.pixelated` | `image-rendering: pixelated` untuk sprite/gambar |
| `.no-scrollbar` | Sembunyikan scrollbar (nav mobile) |

### Animasi

`animate-float`, `animate-float-slow`, `animate-bob`, `animate-blink`,
`animate-shimmer`, `animate-rise` (entrance 240ms; `rise-in`), `confetti-burst`
(12 kotak CSS, tanpa style inline) — didefinisikan di `@theme`/`globals.css` dan
dimatikan di `@media (prefers-reduced-motion: reduce)`. Tambahkan `motion-pause`
pada elemen ambient agar berhenti saat hover/focus. Entrance/reveal landing
memakai **GSAP** (`gsap` + `ScrollTrigger` + `Draggable` + `CustomEase`, dimuat
dinamis oleh `LandingMotion` setelah hidrasi agar tidak membebani First Load).
Dua ease kustom didaftarkan: `sakuOut` (`M0,0 C0.16,1 0.3,1 1,1`) untuk reveal
dan `sakuLift` (`M0,0 C0.34,1 0.64,1 1,1`) untuk hover/interaksi.

- **Intro situs** (`SiteIntro` di `app/page.tsx`): overlay kayu penuh selama
  ~1,5 dtk lalu keluar 240ms (`intro-exit`), bisa dilewati lewat tombol
  `t.common.skipIntro`, klik/tap, atau tombol keyboard apa pun.
  `prefers-reduced-motion` menyembunyikan overlay sepenuhnya. Tanpa JS, CSS
  memiliki hold + exit (delay 1500ms); dengan JS, CSS memakai fallback 5000ms
  (`@media (scripting: enabled)`) dan JS mengambil alih exit setelah hidrasi
  dengan sisa waktu hold dihitung dari `performance.now()`.
- **Handoff intro → entrance landing**: `SiteIntro` menandai
  `documentElement.dataset.intro = "exiting"` dan mengirim event
  `sakusaga:intro-exit` (konstanta di `components/landing/intro-event.ts`) tepat
  saat overlay mulai keluar. `LandingMotion` (client, tanpa UI) menambahkan
  `.landing-armed` ke `[data-landing-root]` saat hidrasi di bawah overlay,
  sehingga hero, header, dan item `data-reveal` ditahan di `opacity: 0` (tidak
  ada kilatan dari keadaan terlihat). Setelah event/fallback, `.landing-live`
  ditambahkan: 6 elemen `.hero-rise` dan item in-view dianimasikan GSAP
  `fromTo` 1800ms `sakuOut` (opacity 0→1 + naik 6px, stagger dari
  `animationDelay` 0–200ms), sedangkan `.site-header-drop` turun halus 8px
  dengan fade 200ms. Jika hidrasi terlambat
  setelah intro CSS selesai (atau elemen intro tidak ada), `LandingMotion` tidak
  memasang `.landing-armed`/`.landing-live` agar konten SSR yang sudah terlihat
  tidak berkedip atau mengulang entrance. Tanpa JS atau reduced-motion, konten
  tetap terlihat statis (tidak ada state tersembunyi di server HTML).
- **Scroll reveal & hover GSAP**: atribut `data-reveal` pada heading/kartu
  landing dianimasikan GSAP 1800ms `sakuOut` (opacity 0→1 + naik 6px,
  stagger via `animationDelay`); item di viewport langsung masuk setelah intro
  selesai, sisanya dipicu `ScrollTrigger` `once` pada `top 92%`. Elemen
  interaktif (`article[data-reveal]` dan panel `.pixel-panel-3d[data-reveal]`)
  mendapat efek hover GSAP: terangkat `-6px` saat `pointerenter` (350ms) dan
  kembali saat `pointerleave` (450ms), hanya pada perangkat `(hover: hover) and
  (pointer: fine)`. Bila chunk GSAP gagal dimuat, `.landing-armed` dilepas agar
  konten tampil statis; reduced-motion tidak memuat GSAP sama sekali.
- **Peta petualangan horizontal** (`AdventureScroll`, `data-adventure-scroll`):
  track 9 kartu (6 fitur `feature1`–`feature6` + 3 langkah `step1`–`step3`).
  Di layar ≥900px `ScrollTrigger`
  mem-`pin` section setinggi `100svh` dan men-scrub `x` track sejauh
  `scrollWidth - viewport` (`scrub: 0.8`, `ease: "none"`) mengikuti scroll
  vertikal; rail progres mengisi dan knob bergeser sesuai progress. `Draggable`
  dipakai dua kali: drag di area kartu (proxy tak terlihat) memetakan delta
  horizontal ke posisi scroll pin sehingga glide tetap diatur scrub, dan knob
  rail dapat diseret langsung (`bounds: rail`) untuk melompat ke progress
  tertentu. Di bawah 900px scroller tetap native (`overflow-x: auto`,
  `scroll-snap-type: x proximity`) tanpa pin; `Draggable` tetap memasang drag
  kartu (memetakan delta ke `scrollLeft`) dan drag knob + tap rail untuk lompat
  ke progress, sementara rail/knob disinkronkan dari event `scroll` viewport.
  Tanpa JS/reduced-motion, scroller native tetap bisa di-scroll dan lebar
  dokumen tidak ikut melebar.
- **Ambient pause**: elemen `data-ambient` (float di hero & koin CTA) dijeda
  oleh `IntersectionObserver` saat offscreen (`data-paused="true"`), kelas
  `.landing-page-hidden` saat tab tersembunyi, dan hover/focus di dalam
  `.ambient-host` (figure hero, panel CTA). Aturan pause diletakkan di luar
  `@layer` agar menang atas utilitas `animate-*` Tailwind v4.
- **Bar progres**: `.xp-fill`/`.hp-fill` memakai `meter-grow` (scaleX dari kiri)
  dan transisi `width`; dimatikan di reduced-motion.
- **Micro-animation**: hover pada logo, ikon/sprite kartu landing, panah tautan,
  fakta hero, dan tautan footer memakai transisi `duration-150` (translate /
  rotate kecil) dengan `motion-reduce:transform-none`. Kartu fitur/mechanics
  memakai hover lift GSAP (bukan `hover:scale-*`); warna border tetap CSS.
  Karena Tailwind v4 memakai
  properti individual `translate`/`rotate`/`scale`, blok reduced-motion global
  juga memaksa ketiganya `none` untuk elemen `.motion-reduce\:transform-none`.

---

## 6. Komponen React

| Komponen | Lokasi | Catatan |
| --- | --- | --- |
| `AdventureScroll` | `components/landing/adventure-scroll.tsx` | Jalur horizontal kartu fitur; pinned + Draggable oleh GSAP di desktop, scroller native di mobile |
| `PageHeader` | `components/page-header.tsx` | Meta kecil + judul + deskripsi + actions |
| `PixelSprite` | `components/pixel/pixel-sprite.tsx` | Sprite SVG inline: coin, slime, chest, star, skull, potion, heart. Ukuran via prop `size` |
| `DemoButton` | `components/demo-button.tsx` | Tombol aksi demo yang memunculkan toast, bukan mutasi data |
| `AppShell` | `components/layout/app-shell.tsx` | Sidebar desktop + sheet mobile + topbar |
| `BossBattle` | `components/dashboard/boss-battle.tsx` | Kartu bos dengan HP bar; `ctaHref`/`ctaLabel` dapat di-override |
| `QuestList` | `components/dashboard/quest-list.tsx` | Daftar quest + klaim; menerima `title`/`subtitle` |
| `TransactionBook` | `components/transactions/transaction-book.tsx` | Tabel transaksi dengan pencarian & filter |
| `SettingsForm` | `components/settings/settings-form.tsx` | Profil + pemilih bahasa |

Semua komponen `ui/*` adalah shadcn/ui yang sudah di-override di layer
`[data-slot="..."]` (button, input, select, dialog, table, dropdown). Jangan
menambahkan `border-radius` atau shadow blur pada komponen tersebut.

### Tombol

| Varian | Tampilan | Kapan |
| --- | --- | --- |
| `default` | Emas, teks gelap | Aksi utama ("Catat Transaksi") |
| `secondary` | Kayu | Aksi sekunder di latar gelap |
| `outline` | Perkamen | Aksi sekunder di atas perkamen |
| `ghost` | Transparan | Tautan "Lihat semua" |
| `destructive` | Merah | Hapus / bahaya |

Tombol: font pixel, uppercase, border 2px, hard shadow 3px, saat `:active`
bergeser 2px dan shadow mengecil (sensasi ditekan).

### Ikon

- `lucide-react` untuk ikon fungsional (ukuran `size-4`, stroke 2).
- `PixelSprite` untuk elemen game (koin, slime, peti, bintang, tengkorak).
- Jangan mencampur ikon outline tebal dengan sprite besar dalam satu grup.

---

## 7. Tata letak

### Shell aplikasi

- Sidebar kiri 264px (desktop ≥ `lg`), berisi logo, grup nav utama, grup game,
  lalu kartu hero mini + tombol bahasa.
- Mobile: nav menjadi `Sheet` yang dipicu tombol menu di topbar.
- Topbar: breadcrumb halaman, streak, gold, toggle bahasa, avatar dropdown.
- Konten: `max-w-7xl`, padding `p-4 sm:p-6 lg:p-8`, jarak antar section
  `space-y-5`.
- Navigasi antar halaman aplikasi menampilkan skeleton statis
  `app/(app)/loading.tsx` (judul, 3 kartu, panel) agar perpindahan terasa
  instan; tanpa animasi dan tanpa teks baru selain `t.common.loading`.
- Link navigasi mem-prefetch boundary seperti biasa; saat hover/touch, prefetch
  di-upgrade ke payload penuh (`experimental.dynamicOnHover`), dan router
  cache menyimpan halaman dinamis 30 detik (`experimental.staleTimes.dynamic`)
  agar tab yang pernah dibuka kembali seketika. Server action tetap
  `revalidatePath` halaman terkait. Grafik dashboard memuat chunk Recharts
  secara dinamis setelah panel tampil agar hidrasi awal lebih ringan.

### Grid umum

```text
ringkasan stat      grid gap-4 sm:grid-cols-2 lg:grid-cols-4
konten + sidebar    grid gap-5 xl:grid-cols-[1.4fr_1fr]
dua kolom setara    grid gap-5 xl:grid-cols-2
kartu achievement   grid gap-4 sm:grid-cols-2 xl:grid-cols-4
```

### Breakpoint

`sm 640` · `md 768` · `lg 1024` · `xl 1280`. Target minimum 360px.
Tabel lebar selalu dibungkus `overflow-x-auto`; kolom sekunder disembunyikan
bertahap (`hidden sm:table-cell`, dst).

---

## 8. Pola halaman

Urutan baku sebuah halaman aplikasi:

1. `PageHeader` — meta kecil, judul, deskripsi, `actions`.
2. Ringkasan statistik (kartu `pixel-panel-dark`).
3. Konten utama (tabel/daftar/kartu di `pixel-panel`).
4. Panel pendukung (quest, companion, tips).

Halaman dengan boss: tempatkan `BossBattle` setelah ringkasan agar HP bos
terlihat tanpa scroll di desktop.

**Landing (`app/page.tsx`)**: ritme section berselang kayu/gelap, tanpa grid 3
kolom identik berulang. Sebelum konten tampil, `SiteIntro` menutup layar
sebentar (lihat §5). Header menampilkan `LanguageToggle` di semua ukuran; di
bawah `sm` tombol dipadatkan menjadi ikon + kode locale aktif agar muat di
360px.

1. `Hero` — 2 kolom: copy + fakta singkat di kiri, preview RPG bertingkat
   (`.pixel-panel-3d`, tilt perspektif ringan) di kanan.
2. `FeatureGrid` — satu kartu unggulan (Bos Anggaran) + 2×2 fitur + banner
   Companion.
3. `HowItWorks` — heading sticky kiri, daftar 3 langkah dengan garis putus.
4. `Mechanics` — bento 7/5: panel XP di kiri, Gold & Streak di kanan.
5. `CtaBanner` — panel kayu sinematik dengan peti + koin.
6. `SiteFooter` — tiga kolom (brand, tautan, ringkasan fitur).

Header publik dan header aplikasi selalu solid (`bg-wood-dark` + border
`pixel-shadow`), tanpa glass/backdrop blur. Scrim modal/sheet juga solid
(`rgba(12,8,5,.74)`).

---

## 9. Suara & copy

- Nada: petualang yang ramah, sedikit dramatis, tidak menggurui.
- ID contoh: "Setiap catatan adalah serangan ke Raja Boros."
- EN contoh: "Every entry is a strike against the Overspend King."
- Label tombol = kata kerja: "Catat Transaksi", "Klaim Reward".
- Hindari jargon keuangan di permukaan game; jelaskan di tooltip/deskripsi.
- Angka selalu lewat `lib/format.ts` (`formatCurrency`, `formatDate`,
  `localized`) agar locale ID/EN konsisten.

---

## 10. Aksesibilitas

- Fokus terlihat: ring emas 3px (`:focus-visible` global).
- Ada tautan "Lewati ke konten utama" di layout.
- Status tidak bergantung warna; sertakan ikon + teks.
- `prefers-reduced-motion` mematikan float/bob/shimmer/rise, scroll reveal,
  entrance landing/header, meter-grow, dan menyembunyikan intro situs serta
  confetti; `LandingMotion` tidak menambahkan kelas animasi sama sekali; elemen
  ambient memakai `motion-pause`/`data-ambient` agar berhenti saat hover/focus
  dan offscreen; micro-animation hover memakai `motion-reduce:transform-none`
  (ditambah reset `translate`/`rotate`/`scale` untuk Tailwind v4).
- Intro situs punya tombol "Lewati intro" yang dapat difokus, dan teks
  dekoratifnya `aria-hidden`.
- Kontras teks body ≥ 4.5:1; teks besar ≥ 3:1.
- Semua `img`/SVG dekoratif diberi `aria-hidden` atau `title` sesuai konteks.
- Form memakai `Label` yang terhubung ke input.

---

## 11. Checklist komponen baru

- [ ] Memakai token warna, bukan hex acak.
- [ ] Border 2–3px `pixel-shadow`, radius ≤ 2px, hard shadow.
- [ ] Heading `font-heading`, body `font-sans`.
- [ ] Bekerja di 360px dan desktop.
- [ ] Status punya ikon/label, bukan hanya warna.
- [ ] Copy ada di `lib/i18n/id.ts` **dan** `lib/i18n/en.ts`.
- [ ] Format uang/tanggal lewat `lib/format.ts`.
- [ ] Animasi menghormati reduced-motion.
