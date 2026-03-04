import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

function AppLayout() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default AppLayout
