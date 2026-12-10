import { useEffect, useState } from 'react'
import Home from './pages/Home.jsx'
import Book from './pages/Book.jsx'

export default function App() {
  const [route, setRoute] = useState(window.location.hash)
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
  return route === '#/book' ? <Book /> : <Home />
}
