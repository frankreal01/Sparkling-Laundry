import { useEffect, useState } from 'react'
import { options as localOptions, catalog as localCatalog, naira, MIN_PIECES } from '../data/pricing'
import { fetchCatalog, createBooking, type Catalog, type BookingResult } from '../api'
import { SiteMenu } from '../components/SiteMenu'
import { TabBar } from '../components/TabBar'
import { Pickup, Review, validate, initialInfo, type Info, type Line } from './Pickup'
import { useCountUp } from '../ui'
import { readAuthHint } from '../authHint'
import '../book.css'
import '../auth.css'
import '../book-api.css'

const LABELS = ['Services', 'Items', 'Pickup', 'Review']

export default function Book() {
  const [step, setStep] = useState<number>(1)
  const [picked, setPicked] = useState<string[]>([])
  const [qty, setQty] = useState<Record<string, number>>({})
  const [stain, setStain] = useState(false)
  const [info, setInfo] = useState<Info>({ ...initialInfo, name: readAuthHint()?.name ?? '' })
  const [tried, setTried] = useState(false)
  const [data, setData] = useState<Catalog | null>(null)
  const [offline, setOffline] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<BookingResult | null>(null)
  const signedIn = !!readAuthHint()

  // Services and prices come from the database through the API.
  useEffect(() => {
    let live = true
    fetchCatalog()
      .then(d => { if (live) setData(d) })
      .catch(() => { if (live) { setData({ options: localOptions, catalog: localCatalog }); setOffline(true) } })
    return () => { live = false }
  }, [])
  const options = data?.options ?? []
  const catalog = data?.catalog ?? {}

  // Signed-in customers: fill in name, phone and email from their account.
  useEffect(() => {
    if (!readAuthHint()) return
    let live = true
    ;(async () => {
      const { supabase } = await import('../supabase')
      const { data: s } = await supabase.auth.getSession()
      const user = s.session?.user
      if (!user || !live) return
      const { data: p } = await supabase.from('profiles').select('full_name,phone').eq('id', user.id).maybeSingle()
      if (!live) return
      setInfo(i => ({ ...i, name: i.name || p?.full_name || '', phone: i.phone || p?.phone || '', email: i.email || user.email || '' }))
    })()
    return () => { live = false }
  }, [])

  // The cart: every selected service, its items, and one combined total.
  const chosen = options.filter(o => picked.includes(o.id))
  const priced = chosen.filter(o => catalog[o.id])
  const quotes = chosen.filter(o => !catalog[o.id])
  const lines: Line[] = priced.flatMap(o =>
    catalog[o.id].groups.flatMap(g => g.items).filter(r => qty[r.id])
      .map(r => ({ service: o.name, name: r.name, qty: qty[r.id], sub: qty[r.id] * r.price })))
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const total = lines.reduce((n, l) => n + l.sub, 0)
  const shown = useCountUp(total)
  const short = priced.length ? Math.max(0, MIN_PIECES - count) : 0
  const canGo = step === 1 ? chosen.length > 0 : step === 2 ? short === 0 : true

  const toggle = (id: string) => setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]))
  const bump = (id: string, d: number) => setQty(q => ({ ...q, [id]: Math.max(0, (q[id] || 0) + d) }))
  const set = (patch: Partial<Info>) => setInfo(i => ({ ...i, ...patch }))
  const go = (n: number) => { setStep(n); window.scrollTo({ top: 0, behavior: 'instant' }) }
  const next = () => {
    if (step === 3 && Object.keys(validate(info)).length) {
      setTried(true)
      setTimeout(() => (document.querySelector('[aria-invalid="true"]') as HTMLElement | null)?.focus(), 0)
      return
    }
    go(step + 1)
  }

  const submit = async () => {
    setError('')
    setSubmitting(true)
    const items = priced.flatMap(o => catalog[o.id].groups.flatMap(g => g.items))
      .filter(r => qty[r.id]).map(r => ({ id: r.id, qty: qty[r.id] }))
    const later = info.when === 'later'
    const needsAddress = info.handover === 'pickup' || info.ret === 'deliver'
    try {
      let token: string | undefined
      if (readAuthHint()) {
        const { supabase } = await import('../supabase')
        token = (await supabase.auth.getSession()).data.session?.access_token
      }
      const result = await createBooking({
        customer_name: info.name.trim(), customer_phone: info.phone.trim(), customer_email: info.email.trim(),
        handover: info.handover, return_method: info.ret,
        area: needsAddress ? info.area.trim() : '', address: needsAddress ? info.address.trim() : '', notes: info.notes.trim(),
        schedule_type: info.when, scheduled_date: later ? info.date : null, scheduled_time: later ? info.time : null,
        is_recurring: info.repeat, repeat_frequency: info.repeat ? info.freq : null,
        latitude: needsAddress ? info.lat : null, longitude: needsAddress ? info.lng : null,
        has_deep_stains: stain, services: picked, items,
      }, token)
      setDone(result)
      window.scrollTo({ top: 0, behavior: 'instant' })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'We could not save your booking. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className={`bk${signedIn ? ' bk-has-tabs' : ''}`}>
        <header className="bk-top"><a href="#/">Sparkling Laundry</a><SiteMenu current="book" /></header>
        <main className="bk-main bk-done">
          <div className="bk-step">
            <span className="bk-badge" aria-hidden="true">✓</span>
            <h1>Booking received</h1>
            <p className="bk-sub">Thank you, {info.name.trim().split(' ')[0]}. Keep your reference below. We will confirm the details with you.</p>
            <div className="bk-ref"><small>Booking reference</small><strong>{done.reference}</strong></div>
            <p className="bk-line"><span>Estimated total</span><span>{done.estimated_total ? naira(done.estimated_total) : 'Quote on request'}</span></p>
            <p className="bk-note">Final amount is confirmed at pickup. Online payment with Paystack is coming soon.</p>
            {!readAuthHint() && <p className="bk-note">Want to see your orders later? <a href="#/signin">Create an account</a> before your next booking.</p>}
            <a className="bk-cta" href="#/">Back to home</a>
          </div>
        </main>
        {signedIn && <TabBar active="book" />}
      </div>
    )
  }

  return (
    <div className={`bk${signedIn ? ' bk-has-tabs' : ''}`}>
      <header className="bk-top">
        <a href="#/">Sparkling Laundry</a>
        <SiteMenu current="book" />
      </header>

      <main className="bk-main">
        <div className="bk-prog">
          <div className="bk-steps" aria-hidden="true">
            {LABELS.map((l, n) => <span key={l} className={n < step ? 'on' : ''} />)}
          </div>
          <p>Step {step} of 4 · {LABELS[step - 1]}</p>
        </div>

        <div key={step} className="bk-step">
          {step === 1 && (
            <>
              <h1>What do you need today?</h1>
              <p className="bk-sub">Select one or more services. Your total updates as you add items.</p>
              {!data && <p className="bk-note" role="status">Loading services…</p>}
              {offline && <p className="bk-note">We could not load live prices, so you are seeing saved prices. Booking may not work right now.</p>}
              <div className="bk-grid">
                {options.map((o, i) => {
                  const on = picked.includes(o.id)
                  return (
                    <button key={o.id} className="bk-card" style={{ animationDelay: `${i * 35}ms` }} aria-pressed={on} onClick={() => toggle(o.id)}>
                      <span><strong>{o.name}</strong>{o.note && <small>{o.note}</small>}</span>
                      <span className="bk-end">
                        {o.quote && <span className="bk-tag">Get a quote</span>}
                        <span className="bk-check" aria-hidden="true">{on ? '✓' : ''}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <button className="bk-link" onClick={() => go(1)}>Add or remove services</button>
              <h1>Add your items</h1>
              <p className="bk-sub">Choose quantities for each service. Totals are estimates until we confirm at pickup.</p>
              {priced.map(o => (
                <section key={o.id}>
                  <h2 className="bk-svc-h">{o.name}</h2>
                  {catalog[o.id].groups.map(g => (
                    <div key={g.title}>
                      {catalog[o.id].groups.length > 1 && <h3 className="bk-h">{g.title}</h3>}
                      {g.items.map(r => (
                        <div className="bk-row" key={r.id}>
                          <span><strong>{r.name}</strong><small>{naira(r.price)} each</small></span>
                          <div className="bk-qty">
                            <button aria-label={`Remove one ${r.name}`} disabled={!qty[r.id]} onClick={() => bump(r.id, -1)}>−</button>
                            <output key={qty[r.id] || 0} className="pop" aria-live="polite">{qty[r.id] || 0}</output>
                            <button aria-label={`Add one ${r.name}`} onClick={() => bump(r.id, 1)}>+</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </section>
              ))}
              {quotes.length > 0 && (
                <p className="bk-note"><strong>Quote on request:</strong> {quotes.map(q => q.name).join(', ')}. We price these after you send your details, and you will see the quote before you pay.</p>
              )}
              {lines.length > 0 && (
                <section className="bk-cart" aria-label="Your cart">
                  <h2 className="bk-h">Your cart</h2>
                  {lines.map(l => <p className="bk-line" key={l.service + l.name}><span>{l.qty} × {l.name}</span><span>{naira(l.sub)}</span></p>)}
                  <p className="bk-line bk-total"><span>Estimated total</span><span>{naira(shown)}</span></p>
                </section>
              )}
              {priced.length > 0 && (
                <>
                  <label className="bk-note">
                    <input type="checkbox" checked={stain} onChange={e => setStain(e.target.checked)} /> Some items have deep stains
                    <small>Deep stains cost extra. We will tell you the amount before you pay.</small>
                  </label>
                  <p className="bk-note">
                    {count > MIN_PIECES ? 'Free customized brand nylon is included with this order.'
                      : `Minimum order is ${MIN_PIECES} pieces. Order more than ${MIN_PIECES} for a free customized brand nylon.`}
                  </p>
                </>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <button className="bk-link" onClick={() => go(2)}>Back to items</button>
              <h1>Pickup and delivery</h1>
              <p className="bk-sub">Tell us how and when. It takes about a minute.</p>
              <Pickup info={info} set={set} tried={tried} />
            </>
          )}

          {step === 4 && (
            <>
              <button className="bk-link" onClick={() => go(3)}>Back to pickup details</button>
              <h1>Review your booking</h1>
              <p className="bk-sub">Check everything. Tap Edit to change anything.</p>
              <Review services={chosen.map(o => o.name)} quotes={quotes.map(o => o.name)} lines={lines} total={total} stain={stain} info={info} go={go} naira={naira} />
              {error && <p className="bk-alert" role="alert">{error}</p>}
            </>
          )}
        </div>
      </main>

      <div className="bk-bar">
        <div>
          {step === 1 && <strong>{chosen.length ? `${chosen.length} ${chosen.length === 1 ? 'service' : 'services'} selected` : 'Select a service'}</strong>}
          {step >= 2 && priced.length > 0 && <><strong>{count} {count === 1 ? 'piece' : 'pieces'} · Estimated {naira(shown)}</strong>{step === 2 && short > 0 && <small>Add {short} more to reach the minimum</small>}{quotes.length > 0 && <small>Plus a quote for {quotes.length} {quotes.length === 1 ? 'service' : 'services'}</small>}</>}
          {step >= 2 && priced.length === 0 && <strong>Quote on request</strong>}
        </div>
        {step < 4
          ? <button className="btn" disabled={!canGo} onClick={next}>Continue</button>
          : <button className="btn" disabled={submitting} onClick={submit}>{submitting ? 'Confirming…' : 'Confirm booking'}</button>}
      </div>
      {signedIn && <TabBar active="book" />}
    </div>
  )
}
