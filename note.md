# Catatan Design System — Neo-Brutalist Light

Ringkasan sistem visual yang benar-benar dipakai di situs ini. Sumber implementasi: `src/styles.css` (Tailwind v4) + utilitas di HTML.

## Palet warna

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `paper` | `#ffffff` | Latar utama, kartu terang |
| `ink` | `#0a0a0a` | Teks, border, bayangan, latar gelap |
| `acid` | `#ffe600` | Aksen utama, CTA, highlight, tag |
| `sky` | `#38b6ff` | Aksen sekunder, tautan, underline aktif |
| `coral` | `#ff4d4d` | Aksen tersier, aksen kecil, highlight |
| `cream` | `#f7f3e8` | Latar bagian linimasa/katalog |
| `mist` | `#eaf6ff` | Latar kartu informasi lembut |
| `blush` | `#fff0ef` | Latar pesan error/catatan |

Aturan praktis: coral, acid, dan sky dipakai sebagai **latar** dengan teks `ink` (bukan teks kecil di atas putih). Teks sekunder di atas putih minimal `text-ink/60`; teks sekunder di atas kartu gelap minimal `text-paper/60`. Semua kombinasi yang lolos audit axe-core memenuhi kontras WCAG AA.

## Tipografi

- **Display** — Archivo variable (500–900), wordmark, headline, judul kartu. `.headline` = uppercase, weight 900, line-height 0.9, tracking -0.035em.
- **Body** — Space Grotesk (500–700).
- **Mono/label** — Space Mono (400/700), uppercase, tracking lebar untuk tag, eyebrow, metadata.
- Font di-host sendiri di `assets/fonts/` (WOFF2 latin subset), `font-display: swap`, preload untuk Archivo & Space Grotesk.
- Skala judul: `.display-hero` → `clamp(3.1rem, 8.6vw, 7.4rem)`; `.display-page` → `clamp(2.75rem, 7.2vw, 6rem)`; `.display-section` → `clamp(2.3rem, 5vw, 4.25rem)`.

## Bayangan, border, sudut

- Hard shadow tanpa blur: `hard-sm` 4px, `hard` 6px, `hard-lg` 10px, `hard-xl` 14px; varian `paper-*`, `acid-*`, `sky`, `coral` untuk latar gelap/berwarna.
- Border tegas 3–4px (`border-[3px]`, `border-4`) untuk kartu, tombol, dan pemisah bagian.
- Sudut kotak (tanpa `rounded-*`), tanpa gradient dekoratif, tanpa blur.
- `.btn-press` / `.card-lift` memakai override unlayered agar bayangan hover/active mengalahkan utilitas `shadow-*`.

## Komponen

- **Tombol** (`btn-press`): hover bergeser 2px + bayangan mengecil, active bergeser 6px tanpa bayangan. Target sentuh minimal 44px (mayoritas 48–58px).
- **Tag** (`tag` + `tag-acid` / `tag-sky` / `tag-coral` / `tag-ink`): pill kotak bergaris 3px, teks mono uppercase; warna teks selalu `ink` (kecuali `tag-ink`).
- **Chip** (`chip`): label teknologi bergaris 2px; di kartu gelap memakai varian transparan ber-border putih dan hover acid.
- **Mockup proyek**: jendela browser tiruan berbasis HTML/CSS (`.mockup`, `.mockup-bar`, `.mockup-body`), bukan gambar. Seluruh mockup dekoratif diberi `aria-hidden="true"` dan teks ilustratifnya tidak mengklaim metrik nyata.
- **Kartu proyek**: `.project-card` dengan tautan stretched (`absolute inset-0`) dan `@click.prevent="openProject('slug')"`; modal detail memakai `role="dialog"`, `aria-modal`, focus trap, Esc, dan sinkronisasi hash `#slug`.
- **Form kontak**: `contactForm()` di `src/app.js`. Mode `mailto:` (default, `data-web3forms-key` kosong) atau kirim langsung via Web3Forms (isi access key di atribut `data-web3forms-key` pada `<form>` di `index.html`); sukses/gagal tampil di panel `role="status"`/`role="alert"` yang difokuskan setelah terlihat (`focusWhenReady`).
- **Header**: sticky 72px, wordmark "Farras." + kotak acid dengan ikon asterisk, tautan nav `.nav-link` dengan underline sky untuk `aria-current="page"`, CTA "Ngobrol", menu seluler lipat (`x-collapse`) dengan badge "Di sini".
- **Footer**: wordmark, ringkasan singkat, lokasi (kota/provinsi saja), tautan navigasi, Email/GitHub/YouTube, kredit "Dibuat dengan sengaja."
- **Linimasa**: `.timeline` dengan garis vertikal `::before` dan `.timeline-item` bergantian kiri/kanan (≥768px); setiap item wajib berupa wrapper `.timeline-item` agar selektor `:nth-child(even)` tetap benar, dengan `reveal` di wrapper dan `card-lift` di kartu dalam.

## Gerak / animasi

- **Hero**: `.hero-rise` (fade + naik 28px, 0.85s, stagger via `--rise-delay`) dan `.hero-zoom` (fade + scale 0.92→1, 0.9s).
- **Scroll reveal**: elemen `.reveal`, `.reveal-left`, `.reveal-right`, `.reveal-scale` mulai tersembunyi hanya jika `<html>` punya class `js`; Alpine `x-intersect:enter.once` menambahkan `.reveal-visible`. Tanpa JavaScript konten tetap terlihat. **Varian arah wajib dipasang bersama kelas dasar `reveal`** (mis. `class="reveal reveal-left"`) — selektor CSS-nya `.js .reveal.reveal-left`, jadi varian tanpa `reveal` tidak akan pernah bergeser/menghilang.
- **Marquee**: `.marquee` translateX 0→-50%, 34s default, duplikat grup diberi `aria-hidden="true"`; berhenti saat hover/focus.
- **Mikro**: `.float-slow`, `.float-slower`, `.spin-slow`, `.spin-slow-reverse`, `.bob-tilt`, `.blink`, `.arrow-bounce`, `.wave-bar`, `.stamp-in`, `.bar-grow`, `.wiggle-hover`.
- **Scroll progress**: bar 4px acid di atas halaman, lebarnya diatur store Alpine `site.progress`.
- **Reduced motion**: `@media (prefers-reduced-motion: reduce)` mematikan durasi animasi/transisi dan memaksa elemen reveal/hero terlihat.

> Jangan menaruh `reveal` dan `card-lift` pada elemen yang sama: `.js .reveal` mengatur `translate`/`transition` dan akan menimpa efek hover. Bungkus dengan `<div class="reveal">` lalu pasang `card-lift` pada anaknya.

## Ikon

- Sumber: `@phosphor-icons/core` (path SVG bold), dikompilasi ke `src/icons.js` oleh `scripts/build-icons.mjs` — total 90 ikon.
- Penulisan di HTML: `<i data-icon="nama" class="..."></i>`; `app.js` membuat sprite `<symbol id="i-nama">` dan mengganti placeholder dengan `<svg class="icon ..."><use href="#i-nama"></svg>` yang `aria-hidden="true"`.
- Ikon di dalam template Alpine (`x-for`, `x-if`) dihidrasi ulang lewat `hydrateIcons(this.$refs.modal)` setelah render.
- Menambah ikon: edit daftar di `scripts/build-icons.mjs` → `npm run build`.

## Breakpoint & tata letak

- **Breakpoint & judul panjang**: heading di kolom sempit (`#about-title`, `#toolkit-title` di beranda) dan `#groups-title` di halaman stack memakai `clamp()` khusus via kelas arbitrary Tailwind agar kata panjang seperti "MENYELESAIKAN" tidak meluber ke kolom sebelah. Heading linimasa terpanjang di `process.html` memakai ukuran dasar lebih kecil di bawah 360px.
- Mobile-first; container `max-w-7xl` (beberapa bagian `max-w-6xl`), padding `px-5 sm:px-8 lg:px-10`.
- Nav desktop muncul di `lg`; menu seluler di bawahnya.
- Grid proyek: 1 kolom → 2 kolom (`md`). Grid keahlian: 1 → 2 kolom (`md`). Kartu proses beranda: 1 → 3 kolom (`md`).
- `overflow-x: clip` di `html`/`body` mencegah geser horizontal dari elemen miring, sementara section bergaris memakai `overflow-hidden`.

## Aksesibilitas & SEO

- Landmark `header`, `nav`, `main`, `section` berlabel, `footer`; skip link "Lewati ke konten utama".
- Fokus terlihat (`:focus-visible` outline sky 3px, offset 3px).
- Menu seluler: `aria-controls`, `aria-expanded`; modal: `role="dialog"`, `aria-modal`, `aria-labelledby`, fokus awal ke tombol tutup, focus trap Tab, Esc, kunci scroll body, fokus kembali ke pemicu.
- Judul halaman & meta description unik, favicon SVG, JSON-LD `Person` di beranda, `lang="id"`.
- Tidak ada nomor telepon atau alamat lengkap di halaman publik.
- Audit: `npm run a11y` (axe-core) = 0 pelanggaran; `npm run validate` (html-validate) = 0 error; `npm run qa` = all checks passed.
