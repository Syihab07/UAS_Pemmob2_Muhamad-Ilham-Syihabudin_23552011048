import { useEffect, useState } from 'react'
import api from '../api/axios'
import Modal from '../components/Modal'
import StatusBadge from '../components/StatusBadge'

const emptyForm = {
  penyewa_id: '',
  periode_bulan: '',
  jumlah: '',
  tanggal_bayar: '',
  metode: 'Transfer',
  status: 'Belum Lunas',
}

export default function PembayaranPage() {
  const [pembayaranList, setPembayaranList] = useState([])
  const [penyewaList, setPenyewaList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/pembayaran'), api.get('/penyewa')])
      .then(([bRes, pRes]) => {
        setPembayaranList(bRes.data)
        setPenyewaList(pRes.data)
      })
      .catch(() => setError('Gagal memuat data pembayaran. Pastikan backend berjalan.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const openCreate = () => {
    setForm(emptyForm)
    setEditingId(null)
    setShowModal(true)
  }

  const openEdit = (b) => {
    setForm({
      penyewa_id: b.penyewa_id,
      periode_bulan: b.periode_bulan,
      jumlah: b.jumlah,
      tanggal_bayar: b.tanggal_bayar?.slice(0, 10) || '',
      metode: b.metode,
      status: b.status,
    })
    setEditingId(b.id)
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const payload = { ...form, tanggal_bayar: form.tanggal_bayar || null }
      if (editingId) {
        const { penyewa_id, ...rest } = payload
        await api.put(`/pembayaran/${editingId}`, rest)
      } else {
        await api.post('/pembayaran', payload)
      }
      setShowModal(false)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Terjadi kesalahan')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus catatan pembayaran ini?')) return
    try {
      await api.delete(`/pembayaran/${id}`)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Terjadi kesalahan')
    }
  }

  const formatRupiah = (n) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0)

  return (
    <div>
      <header className="flex items-center justify-between mb-6">
        <div>
          <p className="text-brass font-semibold text-sm tracking-wide">Transaksi</p>
          <h1 className="font-display text-3xl font-semibold text-teal mt-1">Pembayaran</h1>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Catat Pembayaran</button>
      </header>

      {error && <div className="card p-4 mb-6 border-clay/30 text-clay text-sm">{error}</div>}
      {loading ? (
        <p className="text-ink/50 text-sm">Memuat...</p>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-teal/5 text-ink/60 text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-5 py-3">Penyewa</th>
                <th className="text-left px-5 py-3">Kamar</th>
                <th className="text-left px-5 py-3">Periode</th>
                <th className="text-left px-5 py-3">Jumlah</th>
                <th className="text-left px-5 py-3">Metode</th>
                <th className="text-left px-5 py-3">Status</th>
                <th className="text-right px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {pembayaranList.map((b) => (
                <tr key={b.id} className="hover:bg-paper/60">
                  <td className="px-5 py-3 font-semibold text-teal">{b.nama_penyewa}</td>
                  <td className="px-5 py-3 font-mono">{b.nomor_kamar || '—'}</td>
                  <td className="px-5 py-3">{b.periode_bulan}</td>
                  <td className="px-5 py-3 font-mono">{formatRupiah(b.jumlah)}</td>
                  <td className="px-5 py-3">{b.metode}</td>
                  <td className="px-5 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button className="btn-secondary" onClick={() => openEdit(b)}>Edit</button>
                    <button className="btn-danger" onClick={() => handleDelete(b.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
              {pembayaranList.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-ink/40">Belum ada data pembayaran.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <Modal title={editingId ? 'Edit Pembayaran' : 'Catat Pembayaran'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-field">Penyewa</label>
              <select required disabled={!!editingId} className="input-field disabled:bg-ink/5" value={form.penyewa_id}
                onChange={(e) => setForm({ ...form, penyewa_id: e.target.value })}>
                <option value="">— Pilih penyewa —</option>
                {penyewaList.map((p) => (
                  <option key={p.id} value={p.id}>{p.nama} {p.nomor_kamar ? `· Kamar ${p.nomor_kamar}` : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">Periode (contoh: Juli 2026)</label>
              <input required className="input-field" value={form.periode_bulan}
                onChange={(e) => setForm({ ...form, periode_bulan: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Jumlah (Rp)</label>
              <input required type="number" min="0" className="input-field" value={form.jumlah}
                onChange={(e) => setForm({ ...form, jumlah: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Tanggal Bayar</label>
              <input type="date" className="input-field" value={form.tanggal_bayar}
                onChange={(e) => setForm({ ...form, tanggal_bayar: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Metode</label>
              <select className="input-field" value={form.metode} onChange={(e) => setForm({ ...form, metode: e.target.value })}>
                <option>Transfer</option>
                <option>Tunai</option>
                <option>QRIS</option>
              </select>
            </div>
            <div>
              <label className="label-field">Status</label>
              <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option>Belum Lunas</option>
                <option>Lunas</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Batal</button>
              <button type="submit" className="btn-primary">Simpan</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
