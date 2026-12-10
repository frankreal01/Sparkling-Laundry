import { useEffect, useState } from 'react'
import Home from './pages/Home.jsx'
import Book from './pages/Book.jsx'

export default function App() {
  const [route, setRoute] = useState(window.location.hash)
  useEffect(() => {
    const on = () => { setRoute(window.location.hash); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route === '#/book' ? <Book /> : <Home />
}
