import Alpine from 'alpinejs';
import intersect from '@alpinejs/intersect';
import collapse from '@alpinejs/collapse';
import { iconPaths } from './icons.js';

/* ------------------------------------------------------------------
   Icon sprite: turns <i data-icon="arrow-right"> into an inline SVG.
   No icon CDN needed, so the site works offline.
------------------------------------------------------------------- */
const SVG_NS = 'http://www.w3.org/2000/svg';

function buildIconSprite() {
  if (document.getElementById('icon-sprite')) return;
  const sprite = document.createElementNS(SVG_NS, 'svg');
  sprite.id = 'icon-sprite';
  sprite.setAttribute('aria-hidden', 'true');
  sprite.setAttribute('focusable', 'false');
  sprite.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  sprite.innerHTML = Object.entries(iconPaths)
    .map(([name, paths]) => `<symbol id="i-${name}" viewBox="0 0 256 256">${paths}</symbol>`)
    .join('');
  document.body.prepend(sprite);
}

function hydrateIcons(root = document) {
  root.querySelectorAll('i[data-icon]').forEach((placeholder) => {
    const name = placeholder.getAttribute('data-icon');
    if (!name || !iconPaths[name]) return;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', ['icon', placeholder.getAttribute('class') || ''].join(' ').trim());
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', `#i-${name}`);
    svg.appendChild(use);
    placeholder.replaceWith(svg);
  });
}

/* ------------------------------------------------------------------
   Project case-study data (shared by the works page modal)
------------------------------------------------------------------- */
const projectDetails = {
  mirota: {
    title: 'Sistem Rekrutmen PT Mirota KSM',
    category: 'Web',
    year: '2026',
    role: 'Praktik Industri · Divisi IT PT Mirota KSM',
    summary:
      'Pembangunan ulang situs rekrutmen perusahaan dari CodeIgniter 3 ke Laravel 13, dilengkapi tes online, hak akses berbasis peran, dan enkripsi dokumen pelamar.',
    highlights: [
      'Membangun ulang alur rekrutmen: pengelolaan lowongan, data pelamar, dan proses seleksi dalam satu sistem.',
      'Mengembangkan fitur tes online yang terintegrasi dengan situs rekrutmen untuk pelamar dan tim HRD.',
      'Menerapkan Role-Based Access Control (RBAC) untuk memisahkan kewenangan pelamar, HRD, dan administrator.',
      'Mengenkripsi berkas CV, KTP, dan ijazah pelamar menggunakan AES-256-GCM sebelum disimpan.',
      'Terlibat dalam revitalisasi mirota.id serta dukungan teknis harian perangkat, jaringan, dan CCTV.',
    ],
    stack: ['Laravel 13', 'PHP', 'MySQL', 'Tailwind CSS', 'RBAC', 'AES-256-GCM'],
    links: [],
    note: 'Dikerjakan selama Praktik Industri di PT Mirota KSM (Okt–Des 2026). Kode sumber merupakan milik perusahaan dan tidak dipublikasikan.',
  },
  jkn: {
    title: 'JKN Analytics',
    category: 'AI & Data',
    year: '2026',
    role: 'Proyek Mandiri',
    summary:
      'Platform analitik keluhan pengguna Mobile JKN yang menggabungkan pipeline NLP, dashboard interaktif, dan asisten AI untuk membaca data ulasan.',
    highlights: [
      'Membangun pipeline pembersihan teks Bahasa Indonesia dengan Sastrawi (stopword removal dan stemming).',
      'Menyiapkan dan membandingkan model klasifikasi teks: SVM, LSTM, dan Logistic Regression.',
      'Mengembangkan API FastAPI untuk klasifikasi teks dan chatbot Gemini yang menjawab berdasarkan data dasbor.',
      'Membangun dashboard Astro + Tailwind dengan unggah CSV untuk menjelajahi topik keluhan, tren waktu, dan riwayat unggahan.',
    ],
    stack: ['Python', 'FastAPI', 'Scikit-learn', 'TensorFlow / Keras', 'Sastrawi', 'Gemini API', 'Astro', 'Tailwind CSS'],
    links: [
      { label: 'Lihat repositori', href: 'https://github.com/farrasjagongoding/jkn-analytics', icon: 'github-logo', external: true },
    ],
    note: '',
  },
  nusalearn: {
    title: 'NusaLearn',
    category: 'Web',
    year: '2026',
    role: 'Proyek Tim',
    summary:
      'Platform kuis online untuk guru dan siswa, dengan peran pengguna, kelas virtual, bank soal, dan analitik belajar.',
    highlights: [
      'Mengembangkan alur kuis mulai dari pembuatan soal, sesi pengerjaan siswa, hingga rekap hasil.',
      'Menerapkan peran admin, guru, dan siswa dengan kontrol akses berbasis peran.',
      'Mendukung impor/ekspor soal CSV, kelas virtual, analitik kelas, progres belajar, dan badge.',
      'Dibangun dengan Laravel 12, Inertia.js, React, TypeScript, dan Tailwind CSS.',
    ],
    stack: ['Laravel 12', 'Inertia.js', 'React', 'TypeScript', 'Tailwind CSS', 'Spatie Permission'],
    links: [
      { label: 'Lihat repositori', href: 'https://github.com/farrasjagongoding/nusalearn', icon: 'github-logo', external: true },
    ],
    note: '',
  },
  sil: {
    title: 'Sistem Informasi Laboratorium (SIL)',
    category: 'Web',
    year: '2025',
    role: 'Proyek Tim',
    summary:
      'Sistem manajemen inventaris dan peminjaman alat laboratorium dengan alur persetujuan, pengembalian, dan laporan kerusakan.',
    highlights: [
      'Merancang alur peminjaman alat dari pengajuan, persetujuan, pengambilan, hingga pengembalian.',
      'Menambahkan peran admin, teknisi, dan mahasiswa dengan dasbor yang berbeda.',
      'Membangun notifikasi, kalender peminjaman, laporan kerusakan, dan laporan peminjaman.',
      'Menggunakan Laravel 12, MySQL, Tailwind CSS, dan Alpine.js.',
    ],
    stack: ['Laravel 12', 'PHP', 'MySQL', 'Tailwind CSS', 'Alpine.js', 'Laravel Breeze'],
    links: [
      { label: 'Lihat repositori', href: 'https://github.com/farrasjagongoding/sistem-info-lab', icon: 'github-logo', external: true },
    ],
    note: '',
  },
  cekfakta: {
    title: 'CekFakta.id',
    category: 'AI & Data',
    year: '2025',
    role: 'Proyek Mandiri',
    summary:
      'Alat bantu verifikasi informasi yang menggabungkan penelusuran klaim, web scraping, dan antarmuka Streamlit.',
    highlights: [
      'Mengintegrasikan Google Fact Check Tools API untuk menelusuri klaim berbahasa Indonesia.',
      'Mengumpulkan konteks dari sumber daring menggunakan web scraping.',
      'Membangun antarmuka interaktif Streamlit agar pengguna dapat memeriksa informasi dengan cepat.',
      'Merancang alur otomatisasi verifikasi untuk membantu proses pengecekan berita hoaks.',
    ],
    stack: ['Python', 'Streamlit', 'Fact Check API', 'Web Scraping', 'REST API'],
    links: [
      { label: 'Lihat repositori', href: 'https://github.com/farrasjagongoding/cekfakta-streamlit-app', icon: 'github-logo', external: true },
    ],
    note: '',
  },
  focus: {
    title: 'Focus in Flux',
    category: 'Web',
    year: '2026',
    role: 'Proyek Mandiri · Eksperimen Interaktif',
    summary:
      'Pengalaman interaktif di browser untuk menguji fokus lewat pilihan latar suara, tantangan mendengarkan, dan kuis.',
    highlights: [
      'Merancang alur tiga langkah: siapkan headphone, pilih suasana, lalu pecahkan tantangan.',
      'Menghadirkan lima pilihan latar suara dan kuis dengan skor ketelitian.',
      'Dibangun dengan HTML, CSS, dan JavaScript vanilla; aset dan audio berjalan langsung di browser tanpa framework.',
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'Web Audio API'],
    links: [
      { label: 'Coba demo', href: 'https://focus-in-flux.vercel.app', icon: 'arrow-square-out', external: true },
      { label: 'Lihat repositori', href: 'https://github.com/farrasjagongoding/focus-in-flux', icon: 'github-logo', external: true },
    ],
    note: '',
  },
  mbg: {
    title: 'Analisis Sentimen Topik MBG',
    category: 'AI & Data',
    year: '2026',
    role: 'Proyek Mandiri',
    summary:
      'Eksperimen NLP untuk membaca opini publik terkait topik MBG dan mengukur performa model klasifikasi sentimen.',
    highlights: [
      'Mengumpulkan dan melabeli dataset secara manual sebagai data latih.',
      'Membangun alur pemrosesan teks dan klasifikasi sentimen berbasis Python.',
      'Menghitung akurasi algoritma untuk memvalidasi performa model.',
    ],
    stack: ['Python', 'NLP', 'Sentiment Analysis', 'Pelabelan Data', 'Evaluasi Model'],
    links: [],
    note: 'Proyek mandiri; kode belum dipublikasikan untuk umum.',
  },
  dashboard: {
    title: 'Dashboard Sentimen',
    category: 'AI & Data',
    year: '2025',
    role: 'Proyek Mandiri',
    summary:
      'Dashboard visual untuk memantau hasil analisis sentimen positif, negatif, dan netral secara dinamis.',
    highlights: [
      'Memvisualisasikan distribusi sentimen dengan grafik yang dinamis.',
      'Mengintegrasikan Recharts dan D3.js dalam antarmuka React.',
      'Dirancang untuk membantu pembacaan hasil analisis sentimen secara cepat.',
    ],
    stack: ['React', 'Recharts', 'D3.js', 'JavaScript'],
    links: [],
    note: 'Belum ada repositori publik untuk proyek ini.',
  },
};

/* ------------------------------------------------------------------
   Alpine
------------------------------------------------------------------- */
document.addEventListener('alpine:init', () => {
  Alpine.store('site', {
    mobileOpen: false,
    scrolled: false,
    progress: 0,
    showTop: false,
    ticking: false,

    init() {
      this.update();
      window.addEventListener(
        'scroll',
        () => {
          if (this.ticking) return;
          this.ticking = true;
          requestAnimationFrame(() => {
            this.update();
            this.ticking = false;
          });
        },
        { passive: true },
      );
      window.addEventListener('resize', () => {
        this.update();
        if (window.innerWidth >= 1024 && this.mobileOpen) this.mobileOpen = false;
      });
    },

    update() {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      this.progress = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      this.scrolled = window.scrollY > 8;
      this.showTop = window.scrollY > 700;
    },

    toggleMenu() {
      this.mobileOpen = !this.mobileOpen;
    },

    closeMenu() {
      this.mobileOpen = false;
    },

    toTop() {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    },
  });

  Alpine.data('copyButton', (text) => ({
    copied: false,
    failed: false,
    timer: null,

    async copy() {
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.appendChild(area);
        area.select();
        try {
          ok = document.execCommand('copy');
        } catch {
          ok = false;
        }
        area.remove();
      }
      this.copied = ok;
      this.failed = !ok;
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => {
        this.copied = false;
        this.failed = false;
      }, 2200);
    },
  }));

  Alpine.data('contactForm', () => ({
    name: '',
    email: '',
    subject: '',
    message: '',
    botcheck: '',
    attempted: false,
    opened: false,
    sending: false,
    sent: false,
    failed: false,
    failureMessage: '',
    senderName: '',
    accessKey: '',

    init() {
      this.accessKey = (this.$refs.form?.dataset.web3formsKey || '').trim();
    },

    // true = kirim langsung lewat Web3Forms (butuh access key di data-web3forms-key)
    // false = fallback membuka aplikasi email lewat mailto:
    get direct() {
      return this.accessKey.length > 0;
    },

    get errors() {
      const errors = {};
      if (this.name.trim().length < 2) errors.name = 'Nama minimal 2 karakter.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(this.email.trim())) {
        errors.email = 'Masukkan alamat email yang valid.';
      }
      if (this.message.trim().length < 10) errors.message = 'Ceritakan singkat kebutuhanmu (minimal 10 karakter).';
      return errors;
    },

    get effectiveSubject() {
      return this.subject.trim() || `Kolaborasi dari situs portofolio — ${this.name.trim() || 'Tanpa nama'}`;
    },

    get mailtoHref() {
      const body = [
        `Halo Farras,`,
        '',
        this.message.trim(),
        '',
        '—',
        `Nama: ${this.name.trim()}`,
        `Email: ${this.email.trim()}`,
      ].join('\n');
      return `mailto:farrasahmad2006@gmail.com?subject=${encodeURIComponent(this.effectiveSubject)}&body=${encodeURIComponent(body)}`;
    },

    async submit() {
      this.attempted = true;
      this.opened = false;
      this.sent = false;
      this.failed = false;
      if (Object.keys(this.errors).length > 0) {
        await this.$nextTick();
        const firstInvalid = this.$root.querySelector('[aria-invalid="true"]');
        firstInvalid?.focus();
        return;
      }

      // Mode fallback (tanpa access key): buka aplikasi email pengguna.
      if (!this.direct) {
        this.opened = true;
        window.location.href = this.mailtoHref;
        await this.$nextTick();
        this.focusWhenReady('fallback');
        return;
      }

      if (this.sending) return;
      this.sending = true;
      this.failureMessage = '';
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: this.accessKey,
            name: this.name.trim(),
            email: this.email.trim(),
            subject: this.effectiveSubject,
            message: this.message.trim(),
            replyto: this.email.trim(),
            from_name: 'Situs Portofolio Farras',
            botcheck: this.botcheck ? 'true' : '',
          }),
        });
        let data = null;
        try {
          data = await res.json();
        } catch {
          // Respons bukan JSON (mis. halaman error jaringan) — ditangani lewat status HTTP.
        }
        if (!res.ok || !data?.success) {
          throw new Error(data?.message || `Permintaan gagal (HTTP ${res.status}).`);
        }
        this.senderName = this.name.trim();
        this.sent = true;
        this.name = '';
        this.email = '';
        this.subject = '';
        this.message = '';
        this.botcheck = '';
        this.attempted = false;
        await this.$nextTick();
        this.focusWhenReady('sentPanel');
      } catch (err) {
        this.failed = true;
        this.failureMessage = err instanceof Error ? err.message : 'Terjadi kesalahan saat mengirim.';
        await this.$nextTick();
        this.focusWhenReady('failPanel');
      } finally {
        this.sending = false;
      }
    },

    // Panel status muncul lewat x-show + x-transition; fokuskan setelah benar-benar tampil agar
    // fokus tidak tertinggal di panel lama yang sedang disembunyikan (yang bisa jatuh ke <body>).
    focusWhenReady(refName, tries = 15) {
      const el = this.$refs[refName];
      if (el && el.getClientRects().length > 0) {
        el.focus();
        if (document.activeElement === el) return;
      }
      if (tries > 0) requestAnimationFrame(() => this.focusWhenReady(refName, tries - 1));
    },

    reset() {
      this.name = '';
      this.email = '';
      this.subject = '';
      this.message = '';
      this.botcheck = '';
      this.attempted = false;
      this.opened = false;
      this.sent = false;
      this.failed = false;
      this.failureMessage = '';
    },
  }));

  Alpine.data('worksPage', () => ({
    filter: 'all',
    open: false,
    selected: null,
    lastFocused: null,
    projects: projectDetails,
    previousOverflow: '',

    get counts() {
      const list = Object.values(this.projects);
      return {
        all: list.length,
        web: list.filter((p) => p.category === 'Web').length,
        ai: list.filter((p) => p.category === 'AI & Data').length,
      };
    },

    init() {
      const syncHash = () => {
        const id = decodeURIComponent(window.location.hash.replace('#', ''));
        if (id && this.projects[id]) {
          if (!this.open) this.showProject(id, false);
        }
      };
      if (document.readyState === 'complete') {
        window.setTimeout(syncHash, 120);
      } else {
        window.addEventListener('load', () => window.setTimeout(syncHash, 120), { once: true });
      }
      window.addEventListener('hashchange', syncHash);
    },

    setFilter(value) {
      this.filter = value;
    },

    openProject(id) {
      this.lastFocused = document.activeElement;
      this.showProject(id, true);
    },

    showProject(id, updateHash = true) {
      if (!this.projects[id]) return;
      if (!this.open) {
        this.previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
      }
      this.selected = { id, ...this.projects[id] };
      this.open = true;
      if (updateHash) {
        history.replaceState(null, '', `#${id}`);
      }
      this.$nextTick(() => {
        hydrateIcons(this.$refs.modal || document);
        this.$refs.closeBtn?.focus();
      });
    },

    close() {
      if (!this.open) return;
      this.open = false;
      document.body.style.overflow = this.previousOverflow;
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      if (this.lastFocused && typeof this.lastFocused.focus === 'function') {
        this.lastFocused.focus();
      }
    },

    trapFocus(event) {
      if (!this.open || !this.$refs.modal) return;
      const focusable = Array.from(
        this.$refs.modal.querySelectorAll(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
  }));
});

/* ------------------------------------------------------------------
   Boot
------------------------------------------------------------------- */
buildIconSprite();
hydrateIcons();
window.__hydrateIcons = hydrateIcons;
document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

Alpine.plugin(intersect);
Alpine.plugin(collapse);
window.Alpine = Alpine;
Alpine.start();
