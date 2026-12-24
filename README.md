# AI Video Studio 2D
Fondasi web studio animasi 2D ringan untuk Windows 11 dan perangkat dengan RAM terbatas.

## Menjalankan
Memerlukan Node.js LTS dan npm.
```bash
npm install
npm run dev
```
Buka alamat localhost yang ditampilkan Vite.

## Build
```bash
npm run build
npm run preview
```

## Status MVP 0.1.0
- Dashboard proyek, editor naskah dan nama proyek.
- Pengelolaan adegan: tambah, pilih, edit deskripsi/durasi, hapus.
- Daftar karakter: tambah, edit nama/warna dan pilih profil suara.
- Preview grafis 2D dasar menggunakan PixiJS sebelum proses render.
- Ekspor data proyek JSON lokal.

Belum diimplementasikan: AI storyboard/gambar, TTS, sinkronisasi fonem, rigging karakter tingkat produksi, database/backend, render MP4 FFmpeg, bot Telegram, dan deployment. Jangan menganggap kontrol suara sebagai TTS yang sudah aktif.

## Catatan perangkat
Preview memakai bentuk vektor ringan. Untuk RAM 4 GB, tutup tab/aplikasi berat. Rendering final episode sebaiknya dipindah ke worker/server terpisah.

Versi ini adalah fondasi pengembangan, bukan aplikasi produksi siap render.