import { useEffect, useState } from 'react'
import api from '../api/axios'
import Modal from '../components/Modal'
import StatusBadge from '../components/StatusBadge'

const emptyForm = { nama: '', no_hp: '', email: '', kamar_id: '', tanggal_masuk: '', status: 'Aktif' }

export default function PenyewaPage() {
  const [penyewaList, setPenyewaList] = useState([])
  const [kamarList, setKamarList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/penyewa'), api.get('/kamar')])
      .then(([pRes, kRes]) => {
        setPenyewaList(pRes.data)
        setKamarList(kRes.data)
      })
      .catch(() => setError('Gagal memuat data penyewa. Pastikan backend berjalan.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const openCreate = () => {
    setForm(emptyForm)
    setEditingId(null)
    setShowModal(true)
  }

  const openEdit = (p) => {
    setForm({
      nama: p.nama,
      no_hp: p.no_hp,
      email: p.email || '',
      kamar_id: p.kamar_id || '',
      tanggal_masuk: p.tanggal_masuk?.slice(0, 10) || '',
      status: p.status,
    })
    setEditingId(p.id)
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const payload = { ...form, kamar_id: form.kamar_id || null }
      if (editingId) {
        await api.put(`/penyewa/${editingId}`, payload)
      } else {
        await api.post('/penyewa', payload)
      }
      setShowModal(false)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Terjadi kesalahan')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus penyewa ini? Riwayat pembayaran terkait juga akan terhapus.')) return
    try {
      await api.delete(`/penyewa/${id}`)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Terjadi kesalahan')
    }
  }

  return (
    <div>
      <header className="flex items-center justify-between mb-6">
        <div>
          <p className="text-brass font-semibold text-sm tracking-wide">Data Master</p>
          <h1 className="font-display text-3xl font-semibold text-teal mt-1">Penyewa</h1>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Tambah Penyewa</button>
      </header>

      {error && <div className="card p-4 mb-6 border-clay/30 text-clay text-sm">{error}</div>}
      {loading ? (
        <p className="text-ink/50 text-sm">Memuat...</p>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-teal/5 text-ink/60 text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-5 py-3">Nama</th>
                <th className="text-left px-5 py-3">No. HP</th>
                <th className="text-left px-5 py-3">Kamar</th>
                <th className="text-left px-5 py-3">Tgl. Masuk</th>
                <th className="text-left px-5 py-3">Status</th>
                <th className="text-right px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {penyewaList.map((p) => (
                <tr key={p.id} className="hover:bg-paper/60">
                  <td className="px-5 py-3 font-semibold text-teal">{p.nama}</td>
                  <td className="px-5 py-3 font-mono">{p.no_hp}</td>
                  <td className="px-5 py-3">
                    {p.nomor_kamar ? (
                      <span className="font-mono">{p.nomor_kamar} · {p.tipe_kamar}</span>
                    ) : (
                      <span className="text-ink/30">Belum ada kamar</span>
                    )}
                  </td>
                  <td className="px-5 py-3">{p.tanggal_masuk?.slice(0, 10)}</td>
                  <td className="px-5 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button className="btn-secondary" onClick={() => openEdit(p)}>Edit</button>
                    <button className="btn-danger" onClick={() => handleDelete(p.id)}>Hapus</button>
                  </td>
                </tr>
              ))}
              {penyewaList.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-ink/40">Belum ada data penyewa.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <Modal title={editingId ? 'Edit Penyewa' : 'Tambah Penyewa'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-field">Nama Lengkap</label>
              <input required className="input-field" value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })} />
            </div>
            <div>
              <label className="label-field">No. HP</label>
              <input required className="input-field" value={form.no_hp}
                onChange={(e) => setForm({ ...form, no_hp: e.target.value })} placeholder="0812xxxxxxx" />
            </div>
            <div>
              <label className="label-field">Email</label>
              <input type="email" className="input-field" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Kamar</label>
              <select className="input-field" value={form.kamar_id}
                onChange={(e) => setForm({ ...form, kamar_id: e.target.value })}>
                <option value="">— Belum ditentukan —</option>
                {kamarList.map((k) => (
                  <option key={k.id} value={k.id}>{k.nomor_kamar} · {k.tipe} ({k.status})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">Tanggal Masuk</label>
              <input required type="date" className="input-field" value={form.tanggal_masuk}
                onChange={(e) => setForm({ ...form, tanggal_masuk: e.target.value })} />
            </div>
            <div>
              <label className="label-field">Status</label>
              <select className="input-field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option>Aktif</option>
                <option>Nonaktif</option>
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
