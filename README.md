# Raga — Personal Coaching, Made for Batam

Marketplace demo untuk menemukan personal coach berbagai olahraga di Batam, mengatur jadwal dan lokasi sesi, serta melacak pesanan.

## Menjalankan aplikasi

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Pemeriksaan proyek: `npm run lint` dan `npm run build`.

## Fitur

- Landing page manfaat private coaching dan katalog coach berdasarkan olahraga.
- Form booking untuk memilih coach, tanggal, waktu, dan area di Batam.
- Registrasi/login pelanggan dan halaman pelacakan pesanan.
- Dashboard admin untuk melihat pesanan dan mengubah statusnya.
- Akun demo admin: `admin@raga.id` / `admin123`. Pelanggan dapat membuat akun dari formulir masuk.

## Batasan demo

Data akun, sesi, dan pesanan disimpan di `localStorage` browser agar alur dapat dicoba tanpa layanan eksternal. Ini bukan autentikasi atau penyimpanan produksi: kata sandi dan role tidak aman di penyimpanan client, dan data tidak dibagikan antarperangkat. Sebelum deployment, ganti model demo dengan database serta autentikasi server-side, hash kata sandi, dan pemeriksaan otorisasi di setiap mutasi.

## Pembagian MVC

- `app/`: route Next.js untuk beranda, login, dan dashboard.
- `controllers/`: validasi booking, alur autentikasi demo, query katalog, dan otorisasi perubahan status.
- `models/`: data coach dan aturan akses katalog, akun, sesi, serta pesanan.
- `views/`: komponen UI landing page, form auth, dan dashboard.
