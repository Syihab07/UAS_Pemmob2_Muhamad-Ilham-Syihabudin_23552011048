const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');
const kamarRoutes = require('./routes/kamar');
const penyewaRoutes = require('./routes/penyewa');
const pembayaranRoutes = require('./routes/pembayaran');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Ringkasan untuk dashboard
app.get('/api/dashboard', async (req, res) => {
  try {
    const totalKamar = await pool.query('SELECT COUNT(*) FROM kamar');
    const kamarTerisi = await pool.query(`SELECT COUNT(*) FROM kamar WHERE status = 'Terisi'`);
    const totalPenyewaAktif = await pool.query(`SELECT COUNT(*) FROM penyewa WHERE status = 'Aktif'`);
    const belumLunas = await pool.query(`SELECT COUNT(*) FROM pembayaran WHERE status = 'Belum Lunas'`);
    const pendapatanBulanIni = await pool.query(
      `SELECT COALESCE(SUM(jumlah), 0) AS total FROM pembayaran WHERE status = 'Lunas'`
    );
    res.json({
      total_kamar: parseInt(totalKamar.rows[0].count, 10),
      kamar_terisi: parseInt(kamarTerisi.rows[0].count, 10),
      total_penyewa_aktif: parseInt(totalPenyewaAktif.rows[0].count, 10),
      tagihan_belum_lunas: parseInt(belumLunas.rows[0].count, 10),
      total_pendapatan: parseFloat(pendapatanBulanIni.rows[0].total),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.use('/api/kamar', kamarRoutes);
app.use('/api/penyewa', penyewaRoutes);
app.use('/api/pembayaran', pembayaranRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server backend berjalan di http://localhost:${PORT}`);
});
