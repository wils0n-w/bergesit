# Raga — Personal Coaching, Made for Batam

Marketplace demo untuk menemukan personal coach berbagai olahraga di Batam, mengatur jadwal dan lokasi sesi, serta melacak pesanan.

## Menjalankan aplikasi

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Pemeriksaan proyek: `npm run lint` dan `npm run build`.

Data awal aplikasi tersedia di `data/database.json`, jadi katalog coach dan akun demo ikut tersedia saat repository di-clone tanpa konfigurasi layanan database tambahan.

## Fitur

- Landing page manfaat private coaching dan katalog coach berdasarkan olahraga.
- Form booking pelanggan untuk memilih coach, tanggal, waktu, dan area di Batam; akun Coach dan Admin tidak dapat memesan sesi.
- Coach melampirkan foto bukti sebelum menandai sesi selesai; foto dapat dilihat dari riwayat pesanan.
- Registrasi/login pelanggan dan halaman pelacakan pesanan.
- Dashboard admin untuk melihat pesanan, membuat akun User, serta membuat, mengedit, dan menghapus profil Coach beserta akun terkait.
- Pendaftaran Coach mandiri dilanjutkan ke halaman setup profil; profil yang disimpan langsung masuk ke katalog dan halaman coach.
- Setiap coach katalog terhubung ke akun berdasarkan email; profil baru langsung muncul di katalog dan kategori olahraganya.
- Akun demo: User `user@gmail.com` / `password`, Coach Padel `coach@gmail.com` / `password`, dan Admin `admin@gmail.com` / `password`. Coach seed lainnya memakai alamat `nama@coach.raga.demo` dan kata sandi `password`; daftar akun lengkap tersedia di dashboard admin. Pelanggan atau coach baru juga dapat membuat akun dari formulir masuk.

## Batasan demo

File `data/database.json` hanya berisi data awal akun demo dan katalog coach. Perubahan data akun, sesi, dan pesanan tetap disimpan di `localStorage` browser agar alur dapat dicoba tanpa layanan eksternal. Ini bukan autentikasi atau penyimpanan produksi: kata sandi dan role tidak aman di penyimpanan client, dan data tidak dibagikan antarperangkat. Sebelum deployment, ganti model demo dengan database serta autentikasi server-side, hash kata sandi, dan pemeriksaan otorisasi di setiap mutasi.

## Pembagian MVC

- `app/`: route Next.js untuk beranda, login, dan dashboard.
- `controllers/`: validasi booking, alur autentikasi demo, query katalog, dan otorisasi perubahan status.
- `models/`: data coach dan aturan akses katalog, akun, sesi, serta pesanan.
- `views/`: komponen UI landing page, form auth, dan dashboard.
