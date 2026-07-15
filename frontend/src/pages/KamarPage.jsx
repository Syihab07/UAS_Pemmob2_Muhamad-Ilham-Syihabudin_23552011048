import { useEffect, useState } from 'react'
import api from '../api/axios'
import Modal from '../components/Modal'
import StatusBadge from '../components/StatusBadge'

const emptyForm = { nomor_kamar: '', tipe: 'Standard', harga_bulanan: '', fasilitas: '', status: 'Tersedia' }

export default function KamarPage() {
  const [kamarList, setKamarList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const load = () => {
    setLoading(true)
    api
      .get('/kamar')
      .then((res) => setKamarList(res.data))
      .catch(() => setError('Gagal memuat data kamar. Pastikan backend berjalan.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const openCreate = () => {
    setForm(emptyForm)
    setEditingId(null)
    setShowModal(true)
  }

  const openEdit = (k) => {
    setForm({
      nomor_kamar: k.nomor_kamar,
      tipe: k.tipe,
      harga_bulanan: k.harga_bulanan,
      fasilitas: k.fasilitas || '',
      status: k.status,
    })
    setEditingId(k.id)
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingId) {
        await api.put(`/kamar/${editingId}`, form)
      } else {
        await api.post('/kamar', form)
      }
      setShowModal(false)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Terjadi kesalahan')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus kamar ini? Penyewa yang terkait akan kehilangan referensi kamar.')) return
    try {
      await api.delete(`/kamar/${id}`)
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
          <p className="text-brass font-semibold text-sm tracking-wide">Data Master</p>
          <h1 className="font-display text-3xl font-semibold text-teal mt-1">Kamar</h1>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Tambah Kamar</button>
      </header>

      {error && <div className="card p-4 mb-6 border-clay/30 text-clay text-sm">{error}</div>}
      {loading ? (
        <p className="text-ink/50 text-sm">Memuat...</p>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-teal/5 text-ink/60 text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-5 py-3">No. Kamar</th>
                <th className="text-left px-5 py-3">Tipe</th>
                <th className="text-left px-5 py-3">Harga / Bulan</th>
                <th className="text-left px-5 py-3">Fasilitas</th>
                <th className="text-left px-5 py-3">Status</th>
                <th className="text-left px-5 py-3">Penyewa Aktif</th>
                <th className="text-right px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {kamarList.map((k) => (
                <tr key={k.id} className="hover:bg-paper/60">
                  <td className="px-5 py-3 font-mono font-semibold text-teal">{k.nomor_kamar}</td>
                  <td className="px-5 py-3">{k.tipe}</td>
                  <td className="px-5 py-3 font-mono">{formatRupiah(k.harga_bulanan)}</td>
                  <td className="px-5 py-3 text-ink/60 max-w-xs truncate">{k.fasilitas}</td>
                  <td className="px-5 py-3"><StatusBadge status={k.status} /></td>
                  <td className="px-5 py-3">{k.jumlah_penyewa_aktif}</td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button className="btn-secondary" onClick={() => openEdit(k)}>Edit</button>
                    <button className="btn-danger" onClick={() => handleDelete(k.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
              {kamarList.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-ink/40">Belum ada data kamar.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <Modal title={editingId ? 'Edit Kamar' : 'Tambah Kamar'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-field">Nomor Kamar</label>
              <input required className="input-field" value={form.nomor_kamar}
                onChange={(e) => setForm({ ...form, nomor_kamar: e.target.value })} placeholder="Contoh: A1" />
            </div>
            <div>
              <label className="label-field">Tipe</label>
              <select className="input-field" value={form.tipe} onChange={(e) => setForm({ ...form, tipe: e.target.value })}>
                <option>Standard</option>
                <option>Deluxe</option>
                <option>VIP</option>
              </select>
            </div>
            <div>
              <label className="label-field">Harga Bulanan (Rp)</label>
              <input required type="number" min="0" className="input-field" value={form.harga_bulanan}
                onChange={(e) => setForm({ ...form, harga_bulanan: e.target.value })} placeholder="850000" />
            </div>
            <div>
              <label className="label-field">Fasilitas</label>
              <textarea className="input-field" rows={2} value={form.fasilitas}
                onChange={(e) => setForm({ ...form, fasilitas: e.target.value })} placeholder="Kasur, Lemari, AC" />
            </div>
            <div>
              <label className="label-field">Status</label>
              <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option>Tersedia</option>
                <option>Terisi</option>
                <option>Perbaikan</option>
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
