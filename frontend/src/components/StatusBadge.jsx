const palette = {
  Tersedia: 'text-leaf border-leaf/30 bg-leaf/10',
  Terisi: 'text-brass-dark border-brass/40 bg-brass/10',
  Perbaikan: 'text-clay border-clay/30 bg-clay/10',
  Aktif: 'text-leaf border-leaf/30 bg-leaf/10',
  Nonaktif: 'text-ink/50 border-ink/20 bg-ink/5',
  Lunas: 'text-leaf border-leaf/30 bg-leaf/10',
  'Belum Lunas': 'text-clay border-clay/30 bg-clay/10',
}

export default function StatusBadge({ status }) {
  const cls = palette[status] || 'text-ink/60 border-ink/20 bg-ink/5'
  return <span className={`keytag ${cls}`}>{status}</span>
}
