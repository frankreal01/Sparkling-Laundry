import { useEffect, useState } from 'react'
import Home from './pages/Home'
import Book from './pages/Book'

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
  const book = route === '#/book'
  return <div key={book ? 'book' : 'home'} className="page">{book ? <Book /> : <Home />}</div>
}
