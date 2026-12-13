import { lazy, Suspense, useEffect, useState } from 'react'
import Home from './pages/Home'
import Book from './pages/Book'

// Loaded only when someone opens /#/admin, so customers never download admin code.
const Admin = lazy(() => import('./pages/Admin'))

export default function App() {
  const [route, setRoute] = useState<string>(window.location.hash)
  useEffect(() => {
    const on = () => {
      const h = window.location.hash
      setRoute(h)
      // Only reset scroll on page changes, not on in-page anchors like #services
      if (h === '' || h.startsWith('#/')) window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const page = route === '#/admin' ? 'admin' : route === '#/book' ? 'book' : 'home'
  return (
    <div key={page} className="page">
      {page === 'admin' ? <Suspense fallback={<p style={{ padding: '2rem' }}>Loading…</p>}><Admin /></Suspense>
        : page === 'book' ? <Book /> : <Home />}
    </div>
  )
}
