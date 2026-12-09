import { useEffect, useState } from 'react'
import Home from './pages/Home.jsx'

// Book Now opens service selection. It never creates an order by itself.
function ServiceSelection() {
  return (
    <main className="stub">
      <h1>Choose your service</h1>
      <p>Service selection is the next screen to build. No order has been created.</p>
      <a className="btn" href="#/">Back to home</a>
    </main>
  )
}

export default function App() {
  const [route, setRoute] = useState(window.location.hash)
  useEffect(() => {
    const on = () => setRoute(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route === '#/book' ? <ServiceSelection /> : <Home />
}
