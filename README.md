# HelpTrack

HelpTrack adalah aplikasi Single Page Application (SPA) berbasis vanilla JavaScript untuk manajemen laporan dan koordinasi bantuan bencana di Bali. Proyek ini termasuk mode demo lokal dan integrasi Supabase untuk autentikasi dan data realtime.

## Fitur Utama

- Halaman publik: landing, peta, laporan, cek status.
- Login / register multi-role: admin, donatur, relawan, pelapor.
- Dashboard admin untuk review laporan dan aktivasi bencana.
- Dashboard donatur untuk melihat riwayat donasi dan bencana prioritas.
- Dashboard relawan untuk mengambil tugas dan melihat lokasi tugas.
- Integrasi Supabase untuk auth, penyimpanan file, dan data bencana.
- Mode demo lokal menggunakan `localStorage` ketika Supabase tidak dikonfigurasi.

## Struktur Folder

- `index.html` - root HTML aplikasi.
- `js/` - kode aplikasi utama.
  - `main.js` - bootstrap aplikasi.
  - `router.js` - routing hash-based.
  - `auth.js` - logika autentikasi lokal + Supabase.
  - `data.js` - seed data demo dan store lokal.
  - `lib/supabase.js` - konfigurasi Supabase.
  - `services/` - lapisan service untuk Supabase.
  - `pages/` - halaman SPA yang dirender dinamis.
- `css/` - styling aplikasi.
- `package.json` - konfigurasi dependensi dan skrip.
- `.env.example` - contoh variabel lingkungan Supabase.

## Persiapan dan Jalankan

1. Install dependensi:

```bash
npm install
```

2. Salin file `.env.example` menjadi `.env` dan isi dengan nilai Supabase Anda:

```bash
copy .env.example .env
```

3. Jika memakai Supabase, buka SQL Editor di dashboard Supabase lalu jalankan isi file `supabase/schema.sql`.

4. Jalankan server pengembangan:

```bash
npm run dev
```

5. Buka `http://localhost:5173` di browser.

## Mode Demo

Jika `.env` tidak dikonfigurasi atau Supabase tidak tersedia, aplikasi otomatis beroperasi dalam mode demo menggunakan data lokal di `localStorage`.

Demo login:

- admin@helptrack.id / admin123
- dona@example.com / demo123
- relawan@example.com / demo123

## Build Produksi

```bash
npm run build
```

## Catatan

- `vite.config.js` mengarahkan `publicDir` ke `public/`. Folder ini disediakan sebagai lokasi aset statis jika diperlukan.
- Jika menggunakan Supabase, pastikan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` terisi di `.env`.
- Proyek tidak memiliki test suite; gunakan build Vite untuk memeriksa kelayakan produksi.
 
