import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../supabase'
import { naira } from '../data/pricing'
import '../admin.css'
import '../features.css'

const STATUSES = ['booked', 'picked_up', 'processing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'] as const
type Status = (typeof STATUSES)[number]
const LABEL: Record<Status, string> = {
  booked: 'Booked', picked_up: 'Picked up', processing: 'Processing', ready: 'Ready',
  out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled',
}
type Pay = 'unpaid' | 'paid' | 'refunded'
type Line = { id: string; service_name: string; item_name: string; unit_price: number; quantity: number; line_total: number }
type Booking = {
  id: string; reference: string; customer_name: string; customer_phone: string
  handover: string; return_method: string; area: string | null; address: string | null; notes: string | null
  schedule_type: string; scheduled_date: string | null; scheduled_time: string | null
  is_recurring: boolean; repeat_frequency: string | null; has_deep_stains: boolean; quote_services: string[]
  customer_email: string | null; latitude: number | null; longitude: number | null
  estimated_total: number; final_total: number | null; status: Status; payment_status: Pay
  created_at: string; booking_items: Line[]
}
type Service = { id: string; name: string; is_quote: boolean; active: boolean }
type Price = { id: string; service_id: string; group_title: string; name: string; price_ngn: number; active: boolean }

const when = (iso: string) => new Date(iso).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export default function Admin() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  useEffect(() => {
    document.title = 'Admin | Sparkling Laundry'
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    document.head.appendChild(robots)
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => { data.subscription.unsubscribe(); robots.remove() }
  }, [])

  if (session === undefined) return <div className="ad"><p className="ad-center">Loading…</p></div>
  if (!session) return <Login />
  if (session.user.app_metadata?.role !== 'admin') return <NoAccess email={session.user.email ?? ''} />
  return <Dashboard email={session.user.email ?? ''} />
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (err) setError('That email or password is not correct.')
    setBusy(false)
  }
  return (
    <div className="ad ad-auth">
      <form className="ad-card ad-login" onSubmit={submit}>
        <h1>Admin sign in</h1>
        <p className="ad-muted">Sparkling Laundry Services</p>
        <label>Email<input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
        {error && <p className="ad-error" role="alert">{error}</p>}
        <button className="ad-btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <a className="ad-link" href="#/">Back to the website</a>
      </form>
    </div>
  )
}

function NoAccess({ email }: { email: string }) {
  return (
    <div className="ad ad-auth">
      <div className="ad-card ad-login">
        <h1>No admin access</h1>
        <p className="ad-muted">{email} is signed in, but this account is not an admin.</p>
        <button className="ad-btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
        <a className="ad-link" href="#/">Back to the website</a>
      </div>
    </div>
  )
}

function Dashboard({ email }: { email: string }) {
  const [tab, setTab] = useState<'orders' | 'feedback' | 'customers' | 'prices'>('orders')
  return (
    <div className="ad">
      <header className="ad-top">
        <strong>Sparkling · Admin</strong>
        <span className="ad-email">{email}</span>
        <button className="ad-ghost" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </header>
      <nav className="ad-tabs" aria-label="Sections">
        <button aria-pressed={tab === 'orders'} onClick={() => setTab('orders')}>Orders</button>
        <button aria-pressed={tab === 'feedback'} onClick={() => setTab('feedback')}>Feedback</button>
        <button aria-pressed={tab === 'customers'} onClick={() => setTab('customers')}>Customers</button>
        <button aria-pressed={tab === 'prices'} onClick={() => setTab('prices')}>Prices</button>
      </nav>
      <main className="ad-main">{tab === 'orders' ? <Orders /> : tab === 'feedback' ? <Feedback /> : tab === 'customers' ? <Customers /> : <Prices />}</main>
    </div>
  )
}

function Orders() {
  const [rows, setRows] = useState<Booking[]>([])
  const [filter, setFilter] = useState<Status | 'all'>('all')
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')

  const load = useCallback(async () => {
    setState('loading')
    const { data, error } = await supabase.from('bookings').select('*, booking_items(*)').order('created_at', { ascending: false }).limit(100)
    if (error) { setState('error'); return }
    setRows((data ?? []) as Booking[])
    setState('ready')
  }, [])
  useEffect(() => { void load() }, [load])

  const shown = filter === 'all' ? rows : rows.filter(r => r.status === filter)
  const saved = (b: Booking) => setRows(rs => rs.map(r => (r.id === b.id ? b : r)))

  return (
    <>
      <div className="ad-bar">
        <h2>Orders <span className="ad-muted">({rows.length})</span></h2>
        <button className="ad-ghost" onClick={load}>Refresh</button>
      </div>
      <div className="ad-chips" role="group" aria-label="Filter by status">
        <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All</button>
        {STATUSES.map(s => (
          <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}>{LABEL[s]} {rows.filter(r => r.status === s).length || ''}</button>
        ))}
      </div>
      {state === 'loading' && <p className="ad-center">Loading orders…</p>}
      {state === 'error' && <p className="ad-error" role="alert">Could not load orders. Check that you are signed in as an admin.</p>}
      {state === 'ready' && shown.length === 0 && <p className="ad-empty">No orders here yet.</p>}
      {shown.map(b => <OrderCard key={b.id} b={b} onSaved={saved} />)}
    </>
  )
}

function OrderCard({ b, onSaved }: { b: Booking; onSaved: (b: Booking) => void }) {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<Status>(b.status)
  const [pay, setPay] = useState<Pay>(b.payment_status)
  const [final, setFinal] = useState(b.final_total?.toString() ?? '')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const dirty = status !== b.status || pay !== b.payment_status || final !== (b.final_total?.toString() ?? '')

  const save = async () => {
    const finalTotal = final.trim() === '' ? null : Number(final)
    if (finalTotal !== null && (!Number.isInteger(finalTotal) || finalTotal < 0)) { setMsg('Final total must be a whole number.'); return }
    setBusy(true)
    setMsg('')
    const { error } = await supabase.from('bookings').update({ status, payment_status: pay, final_total: finalTotal }).eq('id', b.id)
    if (error) setMsg('Could not save. Please try again.')
    else { onSaved({ ...b, status, payment_status: pay, final_total: finalTotal }); setMsg('Saved') }
    setBusy(false)
  }

  const needsAddress = b.handover === 'pickup' || b.return_method === 'deliver'
  return (
    <article className="ad-card ad-order">
      <button className="ad-order-head" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <span><strong>{b.reference}</strong><small>{b.customer_name} · {when(b.created_at)}</small></span>
        <span className="ad-end"><span className={`ad-pill s-${b.status}`}>{LABEL[b.status]}</span><b>{b.estimated_total ? naira(b.estimated_total) : 'Quote'}</b></span>
      </button>
      {open && (
        <div className="ad-detail">
          <p><a href={`tel:${b.customer_phone}`}>{b.customer_phone}</a></p>
          {b.customer_email && <p><a href={`mailto:${b.customer_email}`}>{b.customer_email}</a></p>}
          {b.latitude !== null && b.longitude !== null && (
            <p><a href={`https://www.google.com/maps?q=${b.latitude},${b.longitude}`} target="_blank" rel="noreferrer">Open the customer's pinned location in Maps</a></p>
          )}
          <p>{b.handover === 'pickup' ? 'We pick up' : 'Customer drops off'} · {b.return_method === 'deliver' ? 'We deliver' : 'Customer collects'}</p>
          {needsAddress && <p>{b.address}, {b.area}</p>}
          <p>{b.schedule_type === 'asap' ? 'As soon as possible' : `${b.scheduled_date} at ${b.scheduled_time?.slice(0, 5)}`}{b.is_recurring ? ` · Repeats ${b.repeat_frequency?.toLowerCase()}` : ''}</p>
          {b.has_deep_stains && <p className="ad-flag">Customer reported deep stains</p>}
          {b.quote_services.length > 0 && <p className="ad-flag">Quote needed: {b.quote_services.join(', ')}</p>}
          {b.notes && <p>Notes: {b.notes}</p>}
          <div className="ad-lines">
            {b.booking_items.map(i => <p className="ad-line" key={i.id}><span>{i.quantity} × {i.item_name} <small>{i.service_name}</small></span><span>{naira(i.line_total)}</span></p>)}
            <p className="ad-line ad-total"><span>Estimated total</span><span>{naira(b.estimated_total)}</span></p>
          </div>
          <div className="ad-form">
            <label>Status<select value={status} onChange={e => setStatus(e.target.value as Status)}>{STATUSES.map(s => <option key={s} value={s}>{LABEL[s]}</option>)}</select></label>
            <label>Payment<select value={pay} onChange={e => setPay(e.target.value as Pay)}><option value="unpaid">Unpaid</option><option value="paid">Paid</option><option value="refunded">Refunded</option></select></label>
            <label>Final total (₦)<input inputMode="numeric" value={final} onChange={e => setFinal(e.target.value.replace(/\D/g, ''))} placeholder="Set after counting" /></label>
          </div>
          <div className="ad-actions">
            <button className="ad-btn" disabled={!dirty || busy} onClick={save}>{busy ? 'Saving…' : 'Save changes'}</button>
            {msg && <span className={msg === 'Saved' ? 'ad-ok' : 'ad-error'} role="status">{msg}</span>}
          </div>
        </div>
      )}
    </article>
  )
}

function Prices() {
  const [services, setServices] = useState<Service[]>([])
  const [prices, setPrices] = useState<Price[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => {
    Promise.all([
      supabase.from('services').select('id,name,is_quote,active').order('sort_order'),
      supabase.from('price_items').select('id,service_id,group_title,name,price_ngn,active').order('sort_order'),
    ]).then(([s, p]) => {
      if (s.error || p.error) { setState('error'); return }
      setServices(s.data as Service[])
      setPrices(p.data as Price[])
      setState('ready')
    })
  }, [])

  const toggleService = async (s: Service) => {
    const { error } = await supabase.from('services').update({ active: !s.active }).eq('id', s.id)
    if (!error) setServices(list => list.map(x => (x.id === s.id ? { ...x, active: !s.active } : x)))
  }

  if (state === 'loading') return <p className="ad-center">Loading prices…</p>
  if (state === 'error') return <p className="ad-error" role="alert">Could not load prices.</p>
  return (
    <>
      <div className="ad-bar"><h2>Prices</h2></div>
      <p className="ad-muted">Changes go live on the website within about a minute. Turn an item off to hide it from customers.</p>
      {services.map(s => (
        <section className="ad-card" key={s.id}>
          <div className="ad-svc">
            <strong>{s.name}</strong>
            {s.is_quote && <span className="ad-pill">Quote only</span>}
            <label className="ad-toggle"><input type="checkbox" checked={s.active} onChange={() => toggleService(s)} /> Visible</label>
          </div>
          {prices.filter(p => p.service_id === s.id).map(p => <PriceRow key={p.id} p={p} />)}
        </section>
      ))}
    </>
  )
}

function PriceRow({ p }: { p: Price }) {
  const [price, setPrice] = useState(String(p.price_ngn))
  const [active, setActive] = useState(p.active)
  const [saved, setSaved] = useState({ price: String(p.price_ngn), active: p.active })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const dirty = price !== saved.price || active !== saved.active
  const save = async () => {
    if (price === '') { setMsg('Enter a price'); return }
    setBusy(true)
    setMsg('')
    const { error } = await supabase.from('price_items').update({ price_ngn: Number(price), active }).eq('id', p.id)
    if (error) setMsg('Could not save')
    else { setSaved({ price, active }); setMsg('Saved') }
    setBusy(false)
  }
  return (
    <div className="ad-price">
      <span>{p.name}<small>{p.group_title}</small></span>
      <div className="ad-price-edit">
        <span className="ad-naira">₦<input aria-label={`Price for ${p.name}`} inputMode="numeric" value={price} onChange={e => setPrice(e.target.value.replace(/\D/g, ''))} /></span>
        <label className="ad-toggle"><input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} /> On</label>
        <button className="ad-btn ad-small" disabled={!dirty || busy} onClick={save}>{busy ? '…' : 'Save'}</button>
        {msg && <span className={msg === 'Saved' ? 'ad-ok' : 'ad-error'} role="status">{msg}</span>}
      </div>
    </div>
  )
}

type Rev = {
  id: string; author_name: string; rating: number; comment: string; verified: boolean
  status: 'pending' | 'approved' | 'hidden'; created_at: string
}

function Feedback() {
  const [rows, setRows] = useState<Rev[]>([])
  const [filter, setFilter] = useState<Rev['status'] | 'all'>('pending')
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [stars, setStars] = useState('5')
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')

  const load = useCallback(async () => {
    setState('loading')
    const { data, error } = await supabase.from('reviews').select('id,author_name,rating,comment,verified,status,created_at').order('created_at', { ascending: false })
    if (error) { setState('error'); return }
    setRows((data ?? []) as Rev[])
    setState('ready')
  }, [])
  useEffect(() => { void load() }, [load])

  const setStatus = async (r: Rev, status: Rev['status']) => {
    const { error } = await supabase.from('reviews').update({ status }).eq('id', r.id)
    if (!error) setRows(rs => rs.map(x => (x.id === r.id ? { ...x, status } : x)))
  }
  const remove = async (r: Rev) => {
    if (!window.confirm(`Delete the review from ${r.author_name}? This cannot be undone.`)) return
    const { error } = await supabase.from('reviews').delete().eq('id', r.id)
    if (!error) setRows(rs => rs.filter(x => x.id !== r.id))
  }
  const add = async () => {
    setMsg('')
    if (name.trim().length < 2 || text.trim().length < 10) { setMsg('Enter a name and a review of at least 10 characters.'); return }
    const { error } = await supabase.from('reviews').insert({ author_name: name.trim(), rating: Number(stars), comment: text.trim(), status: 'approved', verified: false })
    if (error) { setMsg('Could not add the review.'); return }
    setName(''); setText(''); setStars('5'); setAdding(false)
    void load()
  }

  const shown = filter === 'all' ? rows : rows.filter(r => r.status === filter)
  const count = (s: Rev['status']) => rows.filter(r => r.status === s).length
  return (
    <>
      <div className="ad-bar">
        <h2>Customer feedback <span className="ad-muted">({rows.length})</span></h2>
        <button className="ad-ghost" onClick={() => setAdding(a => !a)}>{adding ? 'Close' : 'Add a review'}</button>
      </div>
      <p className="ad-muted">Only approved reviews show on the website, newest first, up to ten at a time.</p>
      {adding && (
        <div className="ad-card ad-addrev">
          <p className="ad-muted">Add a review a real customer gave you, for example by message. Only add ones you have permission to share.</p>
          <label>Customer name<input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Chidi O." /></label>
          <label>Rating<select value={stars} onChange={e => setStars(e.target.value)}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} stars</option>)}</select></label>
          <label>Review<textarea rows={4} value={text} onChange={e => setText(e.target.value)} /></label>
          {msg && <p className="ad-error" role="alert">{msg}</p>}
          <button className="ad-btn" onClick={add}>Add and publish</button>
        </div>
      )}
      <div className="ad-chips" role="group" aria-label="Filter reviews">
        {(['pending', 'approved', 'hidden'] as const).map(s => <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}>{s[0].toUpperCase() + s.slice(1)} {count(s) || ''}</button>)}
        <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All</button>
      </div>
      {state === 'loading' && <p className="ad-center">Loading feedback…</p>}
      {state === 'error' && <p className="ad-error" role="alert">Could not load feedback.</p>}
      {state === 'ready' && shown.length === 0 && <p className="ad-empty">Nothing here yet.</p>}
      {shown.map(r => (
        <article className="ad-card ad-rev" key={r.id}>
          <div className="ad-bar">
            <span><strong>{r.author_name}</strong>{r.verified && <span className="ad-pill"> Verified customer</span>}<small>{when(r.created_at)}</small></span>
            <span className={`ad-pill ad-rs-${r.status}`}>{r.status}</span>
          </div>
          <p className="ad-stars" aria-label={`${r.rating} out of 5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
          <p>{r.comment}</p>
          <div className="ad-actions">
            {r.status !== 'approved' && <button className="ad-btn ad-small" onClick={() => setStatus(r, 'approved')}>Approve</button>}
            {r.status !== 'hidden' && <button className="ad-ghost" onClick={() => setStatus(r, 'hidden')}>Hide</button>}
            <button className="ad-ghost ad-danger" onClick={() => remove(r)}>Delete</button>
          </div>
        </article>
      ))}
    </>
  )
}

type Contact = { name: string; phone: string; email: string; account: boolean; orders: number; last: string }

function Customers() {
  const [rows, setRows] = useState<Contact[]>([])
  const [q, setQ] = useState('')
  const [note, setNote] = useState('')
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    Promise.all([
      supabase.from('profiles').select('id,email,full_name,phone,created_at'),
      supabase.from('bookings').select('customer_name,customer_phone,customer_email,created_at').order('created_at', { ascending: false }).limit(2000),
    ]).then(([p, b]) => {
      if (p.error || b.error) { setState('error'); return }
      const key = (v: string) => v.replace(/\D/g, '').slice(-10)
      const map = new Map<string, Contact>()
      for (const x of p.data ?? []) {
        map.set(x.phone ? key(x.phone) : `id:${x.id}`, { name: x.full_name ?? '', phone: x.phone ?? '', email: x.email ?? '', account: true, orders: 0, last: x.created_at })
      }
      for (const x of b.data ?? []) {
        const k = key(x.customer_phone)
        const c = map.get(k) ?? { name: x.customer_name, phone: x.customer_phone, email: x.customer_email ?? '', account: false, orders: 0, last: x.created_at }
        c.orders += 1
        if (!c.email && x.customer_email) c.email = x.customer_email
        if (x.created_at > c.last) c.last = x.created_at
        map.set(k, c)
      }
      setRows([...map.values()].sort((a, c) => (a.last < c.last ? 1 : -1)))
      setState('ready')
    })
  }, [])

  const term = q.trim().toLowerCase()
  const shown = term ? rows.filter(r => `${r.name} ${r.phone} ${r.email}`.toLowerCase().includes(term)) : rows
  const phones = shown.map(r => r.phone).filter(Boolean)

  const copy = async () => {
    try { await navigator.clipboard.writeText(phones.join('\n')); setNote(`Copied ${phones.length} numbers.`) } catch { setNote('Could not copy. Use Download instead.') }
  }
  const download = () => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`
    const csv = ['Name,Phone,Email,Type,Orders'].concat(shown.map(r => [r.name, r.phone, r.email, r.account ? 'Account' : 'Guest', String(r.orders)].map(esc).join(','))).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'sparkling-customers.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <div className="ad-bar"><h2>Customers <span className="ad-muted">({rows.length})</span></h2></div>
      <p className="ad-muted">Everyone who signed up or booked, with phone numbers collected in one place.</p>
      <label className="ad-search">Search<input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Name, phone or email" /></label>
      <div className="ad-actions">
        <button className="ad-btn ad-small" onClick={copy} disabled={!phones.length}>Copy numbers</button>
        <button className="ad-ghost" onClick={download} disabled={!shown.length}>Download CSV</button>
        {note && <span className="ad-ok" role="status">{note}</span>}
      </div>
      {state === 'loading' && <p className="ad-center">Loading customers…</p>}
      {state === 'error' && <p className="ad-error" role="alert">Could not load customers.</p>}
      {state === 'ready' && shown.length === 0 && <p className="ad-empty">No customers yet.</p>}
      {shown.map((c, i) => (
        <article className="ad-card ad-cust" key={c.phone + c.email + i}>
          <span><strong>{c.name || 'No name'}</strong><small>{c.phone ? <a href={`tel:${c.phone}`}>{c.phone}</a> : 'No phone yet'}{c.email ? ` · ${c.email}` : ''}</small></span>
          <span className="ad-end"><span className="ad-pill">{c.account ? 'Account' : 'Guest'}</span><small>{c.orders} {c.orders === 1 ? 'order' : 'orders'}</small></span>
        </article>
      ))}
    </>
  )
}
