# Kost Kita — Sistem Manajemen Kost

**UAS Pemrograman Web 2** — Web App Full-Stack untuk mengelola operasional rumah kost:
data kamar, penyewa, dan pembayaran sewa bulanan.

## Deskripsi Aplikasi

Kost Kita adalah aplikasi manajemen kost berbasis web yang membantu pemilik kost mencatat
kamar yang tersedia, penyewa yang menghuni tiap kamar, dan riwayat pembayaran sewa. Aplikasi
terdiri dari dua rumpun fitur CRUD yang saling berelasi:

1. **CRUD Kamar ↔ CRUD Penyewa** — setiap penyewa dikaitkan ke satu kamar (`kamar_id`).
   Saat penyewa baru ditambahkan ke sebuah kamar, status kamar otomatis berubah menjadi
   *Terisi*; saat penyewa dihapus, kamar otomatis kembali *Tersedia*.
2. **CRUD Penyewa ↔ CRUD Pembayaran** — setiap catatan pembayaran dikaitkan ke satu
   penyewa (`penyewa_id`), sehingga riwayat tagihan per penyewa dapat dilihat dan dikelola.

Dashboard menampilkan ringkasan real-time: total kamar, okupansi, penyewa aktif, tagihan
belum lunas, dan total pendapatan.

## Tumpukan Teknologi (Tech Stack)

| Bagian    | Teknologi                                   |
|-----------|----------------------------------------------|
| Frontend  | React + Vite, React Router, Tailwind CSS, Axios |
| Backend   | Node.js + Express                             |
| Database  | PostgreSQL                                    |

## Struktur Folder

```
kost-app/
├── backend/
│   ├── config/db.js          # koneksi PostgreSQL
│   ├── controllers/          # logika CRUD tiap entitas
│   ├── routes/                # definisi endpoint REST API
│   ├── schema.sql             # skema tabel + data awal (seed)
│   ├── server.js              # entry point Express
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/axios.js        # konfigurasi HTTP client
    │   ├── components/         # Sidebar, Modal, StatusBadge
    │   ├── pages/               # Dashboard, Kamar, Penyewa, Pembayaran
    │   ├── App.jsx / main.jsx
    │   └── index.css
    └── .env.example
```

## Panduan Menjalankan Aplikasi di Lokal

### 1. Prasyarat

- Node.js v18 ke atas
- PostgreSQL terpasang dan berjalan (bisa juga lewat pgAdmin/psql)

### 2. Menyiapkan Database

```bash
# buat database baru
createdb kost_db

# jalankan skema + data awal
psql -U postgres -d kost_db -f backend/schema.sql
```

> Jika `createdb`/`psql` tidak dikenali, buka database lewat pgAdmin lalu jalankan isi
> file `backend/schema.sql` melalui Query Tool.

### 3. Menjalankan Backend

```bash
cd backend
npm install
cp .env.example .env
# sesuaikan isi .env dengan kredensial PostgreSQL Anda
npm run dev
```

Backend akan berjalan di `http://localhost:5000`. Cek dengan membuka
`http://localhost:5000/api/health` (harus mengembalikan `{"status":"ok"}`).

### 4. Menjalankan Frontend

Buka terminal baru:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend akan berjalan di `http://localhost:5173` dan otomatis terhubung ke backend
melalui `VITE_API_URL` pada file `.env`.

### 5. Login / Akses

Aplikasi ini tidak memerlukan login — langsung dapat diakses melalui `http://localhost:5173`.

## Ringkasan Endpoint API

| Method | Endpoint                          | Keterangan                        |
|--------|------------------------------------|-------------------------------------|
| GET    | `/api/dashboard`                   | Ringkasan statistik kost            |
| GET/POST | `/api/kamar`                     | List / tambah kamar                 |
| PUT/DELETE | `/api/kamar/:id`                | Ubah / hapus kamar                  |
| GET/POST | `/api/penyewa`                   | List / tambah penyewa               |
| PUT/DELETE | `/api/penyewa/:id`              | Ubah / hapus penyewa                |
| GET/POST | `/api/pembayaran`                | List / tambah pembayaran            |
| GET    | `/api/pembayaran/penyewa/:id`     | Riwayat pembayaran 1 penyewa        |
| PUT/DELETE | `/api/pembayaran/:id`           | Ubah / hapus pembayaran             |

## Catatan Desain

Identitas visual terinspirasi dari papan gantungan kunci kost: navigasi menggunakan warna
teal gelap dengan aksen kuningan (brass), dan status kamar/penyewa/pembayaran ditampilkan
sebagai "key tag" berbentuk pil dengan titik warna sesuai statusnya.
