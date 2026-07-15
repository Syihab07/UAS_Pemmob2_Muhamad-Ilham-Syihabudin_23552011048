const pool = require('../config/db');

// GET semua kamar
exports.getAllKamar = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT k.*,
        (SELECT COUNT(*) FROM penyewa p WHERE p.kamar_id = k.id AND p.status = 'Aktif') AS jumlah_penyewa_aktif
       FROM kamar k ORDER BY k.nomor_kamar ASC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET satu kamar berdasarkan id
exports.getKamarById = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM kamar WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Kamar tidak ditemukan' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST tambah kamar baru
exports.createKamar = async (req, res) => {
  try {
    const { nomor_kamar, tipe, harga_bulanan, fasilitas, status } = req.body;
    if (!nomor_kamar || !tipe || !harga_bulanan) {
      return res.status(400).json({ message: 'nomor_kamar, tipe, dan harga_bulanan wajib diisi' });
    }
    const result = await pool.query(
      `INSERT INTO kamar (nomor_kamar, tipe, harga_bulanan, fasilitas, status)
       VALUES ($1, $2, $3, $4, COALESCE($5, 'Tersedia')) RETURNING *`,
      [nomor_kamar, tipe, harga_bulanan, fasilitas || '', status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'Nomor kamar sudah digunakan' });
    }
    res.status(500).json({ message: err.message });
  }
};

// PUT update kamar
exports.updateKamar = async (req, res) => {
  try {
    const { nomor_kamar, tipe, harga_bulanan, fasilitas, status } = req.body;
    const result = await pool.query(
      `UPDATE kamar SET nomor_kamar = $1, tipe = $2, harga_bulanan = $3,
       fasilitas = $4, status = $5 WHERE id = $6 RETURNING *`,
      [nomor_kamar, tipe, harga_bulanan, fasilitas, status, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Kamar tidak ditemukan' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE kamar
exports.deleteKamar = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM kamar WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Kamar tidak ditemukan' });
    }
    res.json({ message: 'Kamar berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
