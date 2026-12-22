import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../supabase'
import { Icon } from '../components/Icon'
import '../auth.css'

type Mode = 'signin' | 'signup'
const HOME = () => window.location.origin + '/'
const phoneOk = (v: string) => { const n = v.replace(/\D/g, '').length; return n >= 10 && n <= 13 }
const goAccount = () => window.location.replace(HOME() + '#/account')

export default function SignIn() {
  const [mode, setMode] = useState<Mode>('signin')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState('')
  const [returning, setReturning] = useState(() => {
    const sp = new URLSearchParams(window.location.search)
    return sp.has('code') || sp.has('error')
  })

  useEffect(() => {
    document.title = 'Sign in | Sparkling Laundry'
    const sub = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) goAccount()
    })
    // Coming back from Google or from the email link: give the client a moment to finish.
    let timer = 0
    if (returning) {
      timer = window.setTimeout(async () => {
        const { data } = await supabase.auth.getSession()
        if (!data.session) {
          setReturning(false)
          setNotice('Your email is verified. Please sign in to continue.')
          window.history.replaceState(null, '', '/#/signin')
        }
      }, 5000)
    }
    return () => { sub.data.subscription.unsubscribe(); window.clearTimeout(timer) }
  }, [returning])

  const friendly = (m: string) =>
    /already registered|already been registered/i.test(m) ? 'That email already has an account. Try signing in.'
      : /password/i.test(m) && /characters|weak/i.test(m) ? 'Choose a stronger password (8 or more characters).'
      : /rate limit|too many/i.test(m) ? 'Too many attempts. Please wait a few minutes and try again.'
      : 'Something went wrong. Please try again.'

  const google = async () => {
    setError('')
    const { error: err } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: HOME() } })
    if (err) setError('Google sign-in is not available yet. Please use your email.')
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setNotice('')
    if (mode === 'signup' && name.trim().length < 2) { setError('Enter your name.'); return }
    if (mode === 'signup' && !phoneOk(phone)) { setError('Enter a valid phone number.'); return }
    if (password.length < 8) { setError('Your password needs at least 8 characters.'); return }
    setBusy(true)
    if (mode === 'signup') {
      const { data, error: err } = await supabase.auth.signUp({
        email: email.trim(), password,
        options: { data: { full_name: name.trim(), phone: phone.trim() }, emailRedirectTo: HOME() },
      })
      if (err) setError(friendly(err.message))
      else if (data.session) goAccount()
      else setPending(email.trim())
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (err) {
        if (/not confirmed/i.test(err.message)) setPending(email.trim())
        else setError('That email or password is not correct.')
      }
    }
    setBusy(false)
  }

  const resend = async () => {
    setNotice('')
    const { error: err } = await supabase.auth.resend({ type: 'signup', email: pending, options: { emailRedirectTo: HOME() } })
    setNotice(err ? 'Could not resend just now. Please wait a minute and try again.' : 'We sent a new link.')
  }

  if (returning) return <div className="au"><p className="au-center" role="status">Signing you in…</p></div>

  if (pending) {
    return (
      <div className="au">
        <div className="au-card au-center">
          <span className="au-badge"><Icon name="mail" size={28} /></span>
          <h1>Check your email</h1>
          <p className="au-muted">We sent a verification link to <strong>{pending}</strong>. Open it to finish creating your account. Check your spam folder if you do not see it.</p>
          {notice && <p className="au-ok" role="status">{notice}</p>}
          <button className="au-btn" onClick={resend}>Resend the link</button>
          <button className="au-link" onClick={() => { setPending(''); setMode('signin') }}>I have verified. Sign in</button>
        </div>
      </div>
    )
  }

  return (
    <div className="au">
      <div className="au-card">
        <a className="au-back" href="#/">← Back to the website</a>
        <h1>{mode === 'signin' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="au-muted">{mode === 'signin' ? 'Sign in to see your orders.' : 'Save your orders and book faster next time.'}</p>

        <button type="button" className="au-google" onClick={google}><span aria-hidden="true">G</span> Continue with Google</button>
        <div className="au-or"><span>or use your email</span></div>

        <div className="au-tabs" role="group" aria-label="Sign in or create account">
          <button type="button" aria-pressed={mode === 'signin'} onClick={() => { setMode('signin'); setError('') }}>Sign in</button>
          <button type="button" aria-pressed={mode === 'signup'} onClick={() => { setMode('signup'); setError('') }}>Create account</button>
        </div>

        <form onSubmit={submit} noValidate>
          {mode === 'signup' && <label>Full name<input autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></label>}
          {mode === 'signup' && <label>Phone number<input type="tel" inputMode="tel" autoComplete="tel" placeholder="0801 234 5678" value={phone} onChange={e => setPhone(e.target.value)} /></label>}
          <label>Email<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
          <label>Password
            <span className="au-pw">
              <input type={show ? 'text' : 'password'} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} required value={password} onChange={e => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShow(s => !s)}>{show ? 'Hide' : 'Show'}</button>
            </span>
          </label>
          {notice && <p className="au-ok" role="status">{notice}</p>}
          {error && <p className="au-error" role="alert">{error}</p>}
          <button className="au-btn" disabled={busy}>{busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}</button>
        </form>
        <a className="au-link" href="#/book">Continue as a guest</a>
      </div>
    </div>
  )
}
