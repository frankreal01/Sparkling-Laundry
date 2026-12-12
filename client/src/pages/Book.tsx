import { useState } from 'react'
import { options, catalog, naira, MIN_PIECES } from '../data/pricing'
import { phone } from '../data/content'
import { Pickup, Review, validate, initialInfo, type Info, type Line } from './Pickup'
import { useCountUp } from '../ui'
import '../book.css'

const LABELS = ['Services', 'Items', 'Pickup', 'Review']

export default function Book() {
  const [step, setStep] = useState<number>(1)
  const [picked, setPicked] = useState<string[]>([])
  const [qty, setQty] = useState<Record<string, number>>({})
  const [stain, setStain] = useState(false)
  const [info, setInfo] = useState(initialInfo)
  const [tried, setTried] = useState(false)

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

  return (
    <div className="bk">
      <header className="bk-top">
        <a href="#/">Sparkling Laundry</a>
        <a href={phone.href}>Call {phone.label}</a>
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
          : <button className="btn" disabled>Confirm booking</button>}
      </div>
    </div>
  )
}
