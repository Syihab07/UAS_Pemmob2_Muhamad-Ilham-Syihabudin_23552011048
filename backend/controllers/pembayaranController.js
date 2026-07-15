const pool = require('../config/db');

// GET semua pembayaran (join dengan penyewa & kamar)
exports.getAllPembayaran = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT pb.*, pw.nama AS nama_penyewa, k.nomor_kamar
       FROM pembayaran pb
       JOIN penyewa pw ON pb.penyewa_id = pw.id
       LEFT JOIN kamar k ON pw.kamar_id = k.id
       ORDER BY pb.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET satu pembayaran
exports.getPembayaranById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT pb.*, pw.nama AS nama_penyewa, k.nomor_kamar
       FROM pembayaran pb
       JOIN penyewa pw ON pb.penyewa_id = pw.id
       LEFT JOIN kamar k ON pw.kamar_id = k.id
       WHERE pb.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Pembayaran tidak ditemukan' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET riwayat pembayaran untuk 1 penyewa tertentu
exports.getPembayaranByPenyewa = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM pembayaran WHERE penyewa_id = $1 ORDER BY created_at DESC`,
      [req.params.penyewaId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST tambah pembayaran baru
exports.createPembayaran = async (req, res) => {
  try {
    const { penyewa_id, periode_bulan, jumlah, tanggal_bayar, metode, status } = req.body;
    if (!penyewa_id || !periode_bulan || !jumlah) {
      return res.status(400).json({ message: 'penyewa_id, periode_bulan, dan jumlah wajib diisi' });
    }
    const result = await pool.query(
      `INSERT INTO pembayaran (penyewa_id, periode_bulan, jumlah, tanggal_bayar, metode, status)
       VALUES ($1, $2, $3, $4, COALESCE($5,'Transfer'), COALESCE($6,'Belum Lunas')) RETURNING *`,
      [penyewa_id, periode_bulan, jumlah, tanggal_bayar || null, metode, status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT update pembayaran
exports.updatePembayaran = async (req, res) => {
  try {
    const { periode_bulan, jumlah, tanggal_bayar, metode, status } = req.body;
    const result = await pool.query(
      `UPDATE pembayaran SET periode_bulan = $1, jumlah = $2, tanggal_bayar = $3,
       metode = $4, status = $5 WHERE id = $6 RETURNING *`,
      [periode_bulan, jumlah, tanggal_bayar || null, metode, status, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Pembayaran tidak ditemukan' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE pembayaran
exports.deletePembayaran = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM pembayaran WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Pembayaran tidak ditemukan' });
    }
    res.json({ message: 'Pembayaran berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
