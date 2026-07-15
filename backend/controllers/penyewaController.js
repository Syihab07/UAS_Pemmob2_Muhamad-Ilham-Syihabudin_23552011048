const pool = require('../config/db');

// GET semua penyewa (join dengan kamar)
exports.getAllPenyewa = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, k.nomor_kamar, k.tipe AS tipe_kamar, k.harga_bulanan
       FROM penyewa p
       LEFT JOIN kamar k ON p.kamar_id = k.id
       ORDER BY p.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET satu penyewa
exports.getPenyewaById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, k.nomor_kamar, k.tipe AS tipe_kamar, k.harga_bulanan
       FROM penyewa p LEFT JOIN kamar k ON p.kamar_id = k.id
       WHERE p.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Penyewa tidak ditemukan' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST tambah penyewa baru + otomatis set status kamar jadi Terisi
exports.createPenyewa = async (req, res) => {
  const client = await pool.connect();
  try {
    const { nama, no_hp, email, kamar_id, tanggal_masuk, status } = req.body;
    if (!nama || !no_hp || !tanggal_masuk) {
      return res.status(400).json({ message: 'nama, no_hp, dan tanggal_masuk wajib diisi' });
    }
    await client.query('BEGIN');
    const result = await client.query(
      `INSERT INTO penyewa (nama, no_hp, email, kamar_id, tanggal_masuk, status)
       VALUES ($1, $2, $3, $4, $5, COALESCE($6, 'Aktif')) RETURNING *`,
      [nama, no_hp, email || null, kamar_id || null, tanggal_masuk, status]
    );
    if (kamar_id) {
      await client.query(`UPDATE kamar SET status = 'Terisi' WHERE id = $1`, [kamar_id]);
    }
    await client.query('COMMIT');
    res.status(201).json(result.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: err.message });
  } finally {
    client.release();
  }
};

// PUT update penyewa
exports.updatePenyewa = async (req, res) => {
  try {
    const { nama, no_hp, email, kamar_id, tanggal_masuk, status } = req.body;
    const result = await pool.query(
      `UPDATE penyewa SET nama = $1, no_hp = $2, email = $3, kamar_id = $4,
       tanggal_masuk = $5, status = $6 WHERE id = $7 RETURNING *`,
      [nama, no_hp, email, kamar_id || null, tanggal_masuk, status, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Penyewa tidak ditemukan' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE penyewa + bebaskan kamar jika ada
exports.deletePenyewa = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query('SELECT * FROM penyewa WHERE id = $1', [req.params.id]);
    if (existing.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Penyewa tidak ditemukan' });
    }
    const kamarId = existing.rows[0].kamar_id;
    await client.query('DELETE FROM penyewa WHERE id = $1', [req.params.id]);
    if (kamarId) {
      await client.query(`UPDATE kamar SET status = 'Tersedia' WHERE id = $1`, [kamarId]);
    }
    await client.query('COMMIT');
    res.json({ message: 'Penyewa berhasil dihapus' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ message: err.message });
  } finally {
    client.release();
  }
};
