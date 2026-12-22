import { lazy, Suspense, useEffect, useState } from 'react'
import Home from './pages/Home'
import Book from './pages/Book'

// Loaded only when needed, so the public pages stay light.
const Admin = lazy(() => import('./pages/Admin'))
const SignIn = lazy(() => import('./pages/SignIn'))
const Account = lazy(() => import('./pages/Account'))
const Orders = lazy(() => import('./pages/Orders'))
const Review = lazy(() => import('./pages/Review'))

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

  // Google and email links bring people back as /?code=... and finish sign-in on the sign-in page.
  const sp = new URLSearchParams(window.location.search)
  const authReturn = sp.has('code') || sp.has('error')
  const page = authReturn ? 'signin'
    : route === '#/admin' ? 'admin'
    : route === '#/signin' ? 'signin'
    : route === '#/account' ? 'account'
    : route === '#/orders' ? 'orders'
    : route === '#/review' ? 'review'
    : route === '#/book' ? 'book' : 'home'

  return (
    <div key={page} className="page">
      {page === 'home' ? <Home /> : page === 'book' ? <Book /> : (
        <Suspense fallback={<p style={{ padding: '2rem' }}>Loading…</p>}>
          {page === 'admin' ? <Admin /> : page === 'signin' ? <SignIn /> : page === 'orders' ? <Orders /> : page === 'review' ? <Review /> : <Account />}
        </Suspense>
      )}
    </div>
  )
}
