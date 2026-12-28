import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '../components/common/Navbar'
import Footer from '../components/common/Footer'

export default function MainLayout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {/* Re-keyed per page so each route change fades in quietly (opacity only, ~200ms). */}
      <main key={pathname} className="flex-1 animate-fade-in"><Outlet /></main>
      <Footer />
    </div>
  )
}
