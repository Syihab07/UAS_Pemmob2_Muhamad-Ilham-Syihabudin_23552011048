import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import KamarPage from './pages/KamarPage'
import PenyewaPage from './pages/PenyewaPage'
import PembayaranPage from './pages/PembayaranPage'

export default function App() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 px-8 py-8 max-w-6xl">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/kamar" element={<KamarPage />} />
          <Route path="/penyewa" element={<PenyewaPage />} />
          <Route path="/pembayaran" element={<PembayaranPage />} />
        </Routes>
      </main>
    </div>
  )
}
