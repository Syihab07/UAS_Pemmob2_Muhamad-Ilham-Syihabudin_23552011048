import { useEffect, useState } from 'react'
import api from '../api/axios'

function StatCard({ label, value, hint, accent }) {
  return (
    <div className="card p-5">
      <p className="text-xs uppercase tracking-wide text-ink/50 font-semibold">{label}</p>
      <p className={`font-display text-3xl font-semibold mt-2 ${accent}`}>{value}</p>
      {hint && <p className="text-xs text-ink/40 mt-1">{hint}</p>}
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setData(res.data))
      .catch(() => setError('Tidak dapat memuat data ringkasan. Pastikan backend berjalan.'))
  }, [])

  const formatRupiah = (n) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0)

  return (
    <div>
      <header className="mb-8">
        <p className="text-brass font-semibold text-sm tracking-wide">Papan Kunci Digital</p>
        <h1 className="font-display text-3xl font-semibold text-teal mt-1">Ringkasan Kost</h1>
        <p className="text-ink/50 text-sm mt-1">Pantau okupansi kamar, penyewa aktif, dan status tagihan sekilas pandang.</p>
      </header>

      {error && (
        <div className="card p-4 mb-6 border-clay/30 text-clay text-sm font-mono">{error}</div>
      )}

      {data && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Kamar" value={data.total_kamar} accent="text-teal" />
          <StatCard
            label="Kamar Terisi"
            value={`${data.kamar_terisi}/${data.total_kamar}`}
            hint="okupansi saat ini"
            accent="text-brass-dark"
          />
          <StatCard label="Penyewa Aktif" value={data.total_penyewa_aktif} accent="text-leaf" />
          <StatCard
            label="Tagihan Belum Lunas"
            value={data.tagihan_belum_lunas}
            accent="text-clay"
          />
        </div>
      )}

      {data && (
        <div className="card p-6">
          <p className="text-xs uppercase tracking-wide text-ink/50 font-semibold">Total Pendapatan (Lunas)</p>
          <p className="font-mono text-2xl font-semibold text-teal mt-2">{formatRupiah(data.total_pendapatan)}</p>
        </div>
      )}
    </div>
  )
}
