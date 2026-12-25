# Portofolio Farras Ahmad

Situs portofolio statis bergaya **Neo-Brutalist Light** untuk **Farras Ahmad Dany Fauzan** — mahasiswa S1 Teknologi Informasi UNY, Web Developer & AI Enthusiast.

Dibangun dengan HTML semantik, Tailwind CSS v4 yang dikompilasi lokal, dan Alpine.js untuk interaksi. Tanpa framework server, tanpa CDN, dan seluruh font/ikon di-host sendiri.

## Halaman

| File | Isi |
| --- | --- |
| `index.html` | Beranda: hero, marquee, tentang, 3 proyek unggulan, toolkit, cara kerja, kontak |
| `works.html` | Katalog 8 proyek dengan filter kategori (`Semua`, `Web`, `AI & Data`) dan modal studi kasus |
| `stack.html` | Keahlian per kelompok + tautan bukti proyek + prinsip kerja |
| `process.html` | Pendidikan + linimasa 8 pengalaman organisasi, kepanitiaan, dan Praktik Industri |
| `404.html` | Halaman error statis |

## Teknologi

- **HTML5 + CSS** — output Tailwind CSS v4 di `assets/css/style.css`
- **Alpine.js v3** — menu seluler, filter proyek, modal, scroll reveal (`@alpinejs/intersect`), collapse (`@alpinejs/collapse`), salin email, validasi form
- **esbuild** — mem-bundle `src/app.js` menjadi `assets/js/app.js`
- **Font self-hosted** — Archivo, Space Grotesk, Space Mono (`assets/fonts/`)
- **Ikon** — sprite SVG inline dari `@phosphor-icons/core`; placeholder `<i data-icon="nama">` dihidrasi oleh JavaScript

## Menjalankan lokal

Prasyarat: Node.js 20+.

```bash
npm install
npm run dev
```

Buka `http://localhost:5173`. Server statis zero-dependency ada di `scripts/serve.mjs`; port dapat diubah lewat env `PORT`, host lewat `HOST`.

Untuk mengubah kode lalu rebuild otomatis:

```bash
npm run watch:css   # terminal 1
npm run watch:js    # terminal 2
```

## Build

```bash
npm run build
```

Perintah tersebut menjalankan:

1. `build:icons` — membuat ulang `src/icons.js` dari `scripts/build-icons.mjs`
2. `build:css` — Tailwind CLI memindai `*.html` dan `src/app.js`, output diminifikasi ke `assets/css/style.css`
3. `build:js` — esbuild mem-bundle `src/app.js` ke `assets/js/app.js`

> Setelah mengubah `src/styles.css`, `src/app.js`, atau kelas Tailwind di HTML, jalankan `npm run build` (atau mode watch). `assets/css/style.css` dan `assets/js/app.js` adalah file hasil build yang ikut di-commit/di-deploy.

Untuk hosting yang membutuhkan folder output terpisah (Vercel, Netlify, Cloudflare Pages):

```bash
npm run vercel-build
```

Perintah ini menjalankan `npm run build` lalu `scripts/pack-static.mjs`, yang menyalin 5 halaman HTML + folder `assets/` ke `public/`. Folder `src/`, `scripts/`, dan `node_modules` tidak ikut ter-publish.

## Validasi & QA

```bash
npm run validate        # html-validate untuk 5 halaman
npm run check:links     # cek tautan internal, anchor, id, alt gambar, tipe tombol
npm run check:external  # cek HTTP tautan keluar (butuh internet)
```

Untuk QA browser, jalankan `npm run dev` di terminal terpisah lalu:

```bash
npm run qa     # smoke + interaction test (desktop & mobile), screenshot ke qa-shots/
npm run a11y   # audit axe-core (WCAG 2 A/AA + best practices)
```

`qa` dan `a11y` memakai Chrome/Edge yang terpasang di komputer lewat `playwright-core`. Jika browser tidak terdeteksi, set environment variable `CHROME_PATH` ke path executable Chrome/Edge. `QA_BASE` dapat diarahkan ke URL lain (default `http://127.0.0.1:5173`).

Cakupan `qa`: status 200 tiap halaman, sprite ikon, overflow horizontal desktop/mobile (1440, 390, 320px), deteksi teks/heading yang meluber dari kotaknya dan menabrak kolom sebelah, error konsol/jaringan, reveal saat scroll, salin email, validasi + fallback form kontak, filter & hitungan proyek, modal (fokus, hash, Esc, deep link `#slug`), link demo/repo, posisi titik linimasa, menu seluler, serta fallback tanpa JavaScript.

`a11y` terakhir dijalankan dengan hasil **0 pelanggaran** untuk kelima halaman di desktop (1440×900) dan mobile (390×844), termasuk saat modal proyek terbuka.

## Struktur folder

```text
.
├─ index.html, works.html, stack.html, process.html, 404.html
├─ assets/
│  ├─ css/style.css          # hasil build Tailwind
│  ├─ js/app.js              # hasil bundle Alpine + komponen
│  ├─ fonts/                 # WOFF2 latin subset
│  └─ img/farras.jpg, favicon.svg
├─ src/
│  ├─ styles.css             # sumber Tailwind v4 + design system + animasi
│  ├─ app.js                 # ikon, data proyek, komponen Alpine
│  └─ icons.js               # generated — jangan edit manual
├─ scripts/
│  ├─ build-icons.mjs        # daftar ikon Phosphor yang dipakai
│  ├─ pack-static.mjs        # salin halaman + assets ke public/ untuk deploy
│  ├─ serve.mjs              # server preview lokal
│  ├─ qa.mjs, a11y.mjs       # pengujian browser
│  ├─ links.mjs, check-external.mjs, chrome.mjs
│  └─ .htmlvalidate.json
├─ vercel.json               # konfigurasi deploy Vercel
├─ public/                   # hasil `npm run vercel-build` (generated, di-gitignore)
├─ note.md                   # ringkasan design system
└─ package.json
```

## Mengubah konten

- **Teks & data diri** tersebar di file HTML halaman terkait. Header, menu seluler, tombol CTA, dan footer sengaja ditulis langsung di tiap halaman (tidak ada PHP/include) agar setiap halaman tetap ringan dan bisa di-host statis.
- **Detail proyek untuk modal** ada di `projectDetails` dalam `src/app.js` (ringkasan, poin pekerjaan, stack, tautan, catatan). Judul kartu, cover mockup, dan markup kartu ada di `works.html`.
- **Menambah/menghapus proyek**: perbarui kartu di `works.html` + entri di `projectDetails`; angka statistik di hero `works.html` (`08`, `05`, `02`) masih ditulis manual, sedangkan hitungan filter dihitung otomatis dari `projectDetails`. Tambahkan slug baru ke `dynamicTargets` di `scripts/links.mjs` bila perlu.
- **Menambah ikon**: tambahkan nama ikon Phosphor di array `ICONS` pada `scripts/build-icons.mjs`, lalu jalankan `npm run build`. Nama harus sama dengan nama file di `@phosphor-icons/core` (mis. `rocket-launch` → `rocket-launch-bold.svg`).
- **Mengganti foto**: timpa `assets/img/farras.jpg` (disarankan rasio 1:1, lebar ±920px). Pertahankan atribut `width`, `height`, dan `alt` di `index.html`.
- **Grafik warna/tipografi**: ubah token di blok `@theme` pada `src/styles.css`.

### Form kontak

Form saat ini **tidak menyimpan data di server**. Validasi dilakukan di browser, lalu tombol membuka aplikasi email pengguna lewat tautan `mailto:` yang sudah terisi subjek dan isi pesan. Panel fallback muncul bila aplikasi email tidak terbuka. Tanpa JavaScript, form tetap memiliki fallback `action="mailto:..."`.

Untuk memakai backend sungguhan (mis. Formspree, Basin, atau endpoint PHP), ganti handler `submit()` di `contactForm` (`src/app.js`) menjadi `fetch` ke endpoint, atau isi `action`/`method` form di `index.html` dan hapus `@submit.prevent`. Tidak ada data sensitif yang boleh ditaruh di kode front-end.

## Deploy

Situs ini statis murni — tidak ada database, server, atau model AI yang perlu diunduh. Semua font, ikon, CSS, dan JS sudah ada di folder proyek; Vercel hanya perlu menginstal dependency build lalu menjalankan `npm run vercel-build` (otomatis dari `vercel.json`).

### Vercel — lewat CLI (tanpa GitHub)

Jalankan di PowerShell dari `D:\portowebsite`:

```powershell
npx vercel login     # login lewat browser (GitHub/email)
npx vercel           # deploy preview pertama; nama proyek mis. farras-portfolio
npx vercel --prod    # deploy ke domain produksi https://<nama-proyek>.vercel.app
```

Saat pertama kali jalan, jawab prompt: *Set up and deploy?* `Y`, pilih scope akunmu, *Link to existing project?* `N`, nama proyek bebas, direktori `./`. Pengaturan build (Framework `Other`, Build Command `npm run vercel-build`, Output Directory `public`) sudah terbaca dari `vercel.json`, jadi tidak perlu diubah manual.

Untuk memperbarui situs setelah edit: `npm run build` (opsional, untuk cek lokal) lalu `npx vercel --prod` lagi.

### Vercel — lewat GitHub (auto-deploy tiap push)

1. Buat repositori kosong di GitHub (mis. `farras-portfolio`), lalu dari `D:\portowebsite`:

   ```powershell
   git init
   git add .
   git commit -m "Portofolio Farras Ahmad"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```

   `.gitignore` sudah mengecualikan `node_modules/`, `qa-shots/`, `qa-*.txt`, `public/`, dan `.vercel/`.

2. Buka [vercel.com/new](https://vercel.com/new) → **Import Git Repository** → pilih repo tadi.
3. Biarkan pengaturan dari `vercel.json` (Framework `Other`, Build Command `npm run vercel-build`, Output Directory `public`) → **Deploy**.
4. Setiap `git push` ke `main` otomatis deploy ulang. Domain kustom bisa ditambahkan di **Project → Settings → Domains**.

### Host statis lain

- **Netlify / Cloudflare Pages**: build command `npm run vercel-build`, publish/output directory `public`
- **GitHub Pages**: publikasikan branch yang berisi HTML + folder `assets/` (hasil build), atau gunakan GitHub Actions untuk `npm ci && npm run build` lalu deploy root
- **Hosting statis lain**: unggah isi folder `public/` (5 halaman HTML + `assets/`)

Catatan:

- Path aset dan tautan internal memakai path relatif, sehingga cocok untuk root domain maupun subfolder (mis. GitHub Pages project site).
- `404.html` berada di root folder `public/` sehingga otomatis dipakai Vercel, GitHub Pages, Netlify, Cloudflare Pages, dan server lokal (`scripts/serve.mjs`).
- Halaman memakai meta description unik, Open Graph dasar, dan JSON-LD `Person` di beranda. Tambahkan `og:image`, `canonical`, dan `sitemap.xml` setelah domain final diketahui.

## Konten, privasi, dan batasan

- Semua konten berasal dari CV, laporan Praktik Industri, repositori GitHub, dan konfirmasi pemilik: proyek, peran organisasi, pendidikan, dan tautan yang tampil sudah diverifikasi.
- **Tidak dipublikasikan**: nomor telepon, alamat rumah lengkap, dan akun yang tidak terverifikasi (LinkedIn/Twitter). Kontak publik hanya email, GitHub, dan YouTube.
- **Tidak ada metrik karangan**: angka persentase, jumlah pengguna, atau testimoni tidak dicantumkan karena tidak ada data terverifikasi.
- Proyek privat (Mirota, MBG, Dashboard Sentimen) dijelaskan tanpa membuka kode; proyek dengan repo publik menautkan GitHub.
- Status "Praktik Industri, Okt–Des 2026" dan "Terbuka untuk proyek & kolaborasi" perlu diperbarui bila statusnya berubah (cari di `index.html` dan `process.html`).
- Ikon, animasi, dan pengalaman penuh membutuhkan JavaScript; tanpa JavaScript konten tetap terbaca, tetapi filter, modal, dan salin email tidak aktif. `prefers-reduced-motion` dihormati.
- Folder `src/` dan `scripts/` hanya untuk pengembangan; keduanya tidak diperlukan saat deployment.
