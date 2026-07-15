-- =========================================================
-- Skema Database: Sistem Manajemen Kost
-- Database: PostgreSQL
-- =========================================================
-- Cara pakai:
--   createdb kost_db
--   psql -U postgres -d kost_db -f schema.sql
-- =========================================================

DROP TABLE IF EXISTS pembayaran CASCADE;
DROP TABLE IF EXISTS penyewa CASCADE;
DROP TABLE IF EXISTS kamar CASCADE;

-- =========================================================
-- Tabel 1: kamar
-- =========================================================
CREATE TABLE kamar (
    id SERIAL PRIMARY KEY,
    nomor_kamar VARCHAR(10) NOT NULL UNIQUE,
    tipe VARCHAR(50) NOT NULL,              -- Standard, Deluxe, VIP
    harga_bulanan NUMERIC(12,2) NOT NULL,
    fasilitas TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'Tersedia', -- Tersedia / Terisi / Perbaikan
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- =========================================================
-- Tabel 2: penyewa (berelasi ke kamar -> kamar_id)
-- =========================================================
CREATE TABLE penyewa (
    id SERIAL PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    no_hp VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    kamar_id INTEGER REFERENCES kamar(id) ON DELETE SET NULL,
    tanggal_masuk DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Aktif', -- Aktif / Nonaktif
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- =========================================================
-- Tabel 3: pembayaran (berelasi ke penyewa -> penyewa_id)
-- =========================================================
CREATE TABLE pembayaran (
    id SERIAL PRIMARY KEY,
    penyewa_id INTEGER NOT NULL REFERENCES penyewa(id) ON DELETE CASCADE,
    periode_bulan VARCHAR(20) NOT NULL,      -- contoh: 'Juli 2026'
    jumlah NUMERIC(12,2) NOT NULL,
    tanggal_bayar DATE,
    metode VARCHAR(30) DEFAULT 'Transfer',   -- Transfer / Tunai / QRIS
    status VARCHAR(20) NOT NULL DEFAULT 'Belum Lunas', -- Lunas / Belum Lunas
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- =========================================================
-- Data awal (seed) supaya aplikasi langsung bisa dicoba
-- =========================================================
INSERT INTO kamar (nomor_kamar, tipe, harga_bulanan, fasilitas, status) VALUES
('A1', 'Standard', 850000, 'Kasur, Lemari, Kipas Angin', 'Terisi'),
('A2', 'Standard', 850000, 'Kasur, Lemari, Kipas Angin', 'Tersedia'),
('A3', 'Deluxe',   1200000, 'Kasur, Lemari, AC, Kamar Mandi Dalam', 'Terisi'),
('B1', 'VIP',      1800000, 'Kasur Queen, Lemari, AC, KM Dalam, TV', 'Tersedia'),
('B2', 'Deluxe',   1200000, 'Kasur, Lemari, AC, Kamar Mandi Dalam', 'Perbaikan');

INSERT INTO penyewa (nama, no_hp, email, kamar_id, tanggal_masuk, status) VALUES
('Ahmad Fauzi', '081234567891', 'fauzi@mail.com', 1, '2026-01-10', 'Aktif'),
('Siti Rahma', '081234567892', 'siti.rahma@mail.com', 3, '2026-02-15', 'Aktif');

INSERT INTO pembayaran (penyewa_id, periode_bulan, jumlah, tanggal_bayar, metode, status) VALUES
(1, 'Juni 2026', 850000, '2026-06-05', 'Transfer', 'Lunas'),
(1, 'Juli 2026', 850000, NULL, 'Transfer', 'Belum Lunas'),
(2, 'Juni 2026', 1200000, '2026-06-03', 'QRIS', 'Lunas'),
(2, 'Juli 2026', 1200000, NULL, 'Tunai', 'Belum Lunas');
