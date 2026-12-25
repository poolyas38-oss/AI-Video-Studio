# AI Video Studio 2D

Web app studio animasi 2D berbasis React, TypeScript, Vite, dan PixiJS. Dirancang sebagai MVP ringan untuk Windows 11; preview memakai grafis vektor sederhana.

## Persyaratan
- Node.js 20 LTS atau lebih baru
- npm
- Browser modern (Chrome/Edge disarankan)

## Menjalankan di Windows 11
1. Unduh atau clone repositori ini.
2. Buka folder proyek di terminal.
3. Jalankan:

```powershell
npm install
npm run dev
```

4. Buka URL lokal yang ditampilkan Vite (biasanya http://localhost:5173).

## Build produksi lokal
```powershell
npm run build
npm run preview
```
Hasil build ada di folder `dist`.

## Fitur yang dapat diuji pada MVP
- Dashboard proyek dan pengubahan nama episode.
- Autosave data proyek ke localStorage browser.
- Ekspor proyek ke file JSON dan impor kembali file JSON.
- Tambah, pilih, edit, dan hapus adegan.
- Ubah judul, deskripsi, dan durasi adegan (1–180 detik per adegan).\n- Susun ulang urutan adegan dengan tombol naik/turun dan lihat ringkasan durasi episode.\n- Tambahkan dialog per adegan, pilih tokoh pembicara, isi teks, serta atur waktu mulai dan durasi dialog.
- Tambah, ubah, dan hapus karakter; atur warna serta kategori profil suara.
- Preview PixiJS demonstratif dengan tombol putar/jeda.
- Layout responsif untuk desktop dan layar kecil.

## Skenario uji manual
1. Buka Studio, ubah nama proyek dan naskah; refresh browser dan pastikan data tetap ada.
2. Tambah adegan, ubah judul/deskripsi/durasi, pilih adegan tersebut lalu periksa label preview.
3. Hapus adegan aktif; aplikasi seharusnya memilih adegan lain atau menampilkan status kosong.
4. Tambah karakter, ubah nama/warna/profil suara, lalu hapus karakter.
5. Tambahkan dialog pada dua tokoh berbeda di satu adegan; pastikan pembicara, teks, dan waktu dapat diubah.\n6. Ekspor JSON, ubah beberapa data, lalu impor file tadi; data harus kembali.
6. Impor file JSON yang tidak sesuai; aplikasi harus menampilkan pemberitahuan gagal tanpa crash.
7. Jalankan `npm run build`; proses harus selesai tanpa error TypeScript/Vite.

## Batasan yang diketahui
Preview saat ini adalah demonstrasi karakter vektor sederhana, bukan editor rigging atau animasi karakter produksi. Dialog multi-karakter sudah dapat ditulis dan dijadwalkan per adegan, tetapi belum diputar sebagai audio. Profil suara hanya metadata; belum ada TTS/audio, lip-sync fonem, atau sinkronisasi gerak mulut. Belum ada AI pembuat storyboard/gambar, backend/database, render MP4/FFmpeg, antrean render, penyimpanan cloud, autentikasi, maupun bot Telegram. Jangan menganggap aplikasi sudah dapat menghasilkan video final.

## Perangkat dengan RAM 4 GB
Tutup aplikasi dan tab browser yang tidak diperlukan. Gunakan preview untuk proyek sederhana. Rendering video final sebaiknya diproses pada worker/server terpisah pada tahap pengembangan berikutnya.

## Publikasi uji melalui GitHub Pages
Workflow publikasi disiapkan untuk menghasilkan versi web statis. Pada pengaturan repository, buka **Settings → Pages**, pilih **GitHub Actions** sebagai Build and deployment source. Setelah itu, push ke branch `main` akan menjalankan build dan publikasi. Halaman akan tersedia di:
`https://poolyas38-oss.github.io/AI-Video-Studio/`
Publikasi ini hanya untuk MVP frontend; data masih tersimpan di browser masing-masing dan fitur backend belum tersedia.
