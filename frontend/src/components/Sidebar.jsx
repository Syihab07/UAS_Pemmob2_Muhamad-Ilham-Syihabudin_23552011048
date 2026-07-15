import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/kamar', label: 'Kamar', icon: '🚪' },
  { to: '/penyewa', label: 'Penyewa', icon: '🧑‍🤝‍🧑' },
  { to: '/pembayaran', label: 'Pembayaran', icon: '💳' },
]

export default function Sidebar() {
  return (
    <aside className="w-64 shrink-0 bg-teal text-paper min-h-screen flex flex-col">
      <div className="px-6 py-7 border-b border-paper/10">
        <p className="font-display text-2xl font-semibold leading-none">Kost Kita</p>
        <p className="text-paper/50 text-xs mt-1 tracking-wide">Papan Kunci Digital</p>
      </div>

      {/* Peg board: each nav item hangs like a key tag on a peg */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative
               ${isActive ? 'bg-paper text-teal shadow-sm' : 'text-paper/75 hover:bg-paper/10 hover:text-paper'}`
            }
          >
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center text-base border
                border-paper/20 bg-teal-dark/40 group-[.active]:border-brass`}
            >
              {l.icon}
            </span>
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-6 py-5 border-t border-paper/10 text-paper/40 text-xs">
        UAS Pemrograman Web 2 <br /> Manajemen Kost
      </div>
    </aside>
  )
}
