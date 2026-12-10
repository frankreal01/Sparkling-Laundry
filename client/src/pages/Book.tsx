import { useState } from 'react'
import { options, catalog, naira, MIN_PIECES } from '../data/pricing'
import { phone } from '../data/content'
import { Pickup, Review, validate, initialInfo, type Info } from './Pickup'
import { useCountUp } from '../ui'
import '../book.css'

const LABELS = ['Service', 'Items', 'Pickup', 'Review']

export default function Book() {
  const [step, setStep] = useState<number>(1)
  const [svc, setSvc] = useState<string | null>(null)
  const [qty, setQty] = useState<Record<string, number>>({})
  const [stain, setStain] = useState(false)
  const [info, setInfo] = useState(initialInfo)
  const [tried, setTried] = useState(false)

  const opt = options.find(o => o.id === svc)
  const cat = opt && catalog[opt.id]
  const rows = cat ? cat.groups.flatMap(g => g.items) : []
  const lines = rows.filter(r => qty[r.id]).map(r => ({ name: r.name, qty: qty[r.id], sub: qty[r.id] * r.price }))
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const total = lines.reduce((n, l) => n + l.sub, 0)
  const shown = useCountUp(total)
  const short = cat ? Math.max(0, MIN_PIECES - count) : 0
  const canGo = step === 1 ? !!svc : step === 2 ? (cat ? short === 0 : true) : true

  const bump = (id: string, d: number) => setQty(q => ({ ...q, [id]: Math.max(0, (q[id] || 0) + d) }))
  const pick = (id: string) => { setSvc(id); setQty({}); setStain(false) }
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
            <p className="bk-sub">Choose a service. You can review everything before you confirm.</p>
            <div className="bk-grid">
              {options.map((o, i) => (
                <button key={o.id} className="bk-card" style={{ animationDelay: `${i * 35}ms` }} aria-pressed={svc === o.id} onClick={() => pick(o.id)}>
                  <span><strong>{o.name}</strong>{o.note && <small>{o.note}</small>}</span>
                  {o.quote && <span className="bk-tag">Get a quote</span>}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <button className="bk-link" onClick={() => go(1)}>Back to services</button>
            <h1>{opt?.name}</h1>
            {cat ? (
              <>
                <p className="bk-sub">Add the pieces you want cleaned. Totals are estimates until we confirm at pickup.</p>
                {cat.groups.map(g => (
                  <section key={g.title}>
                    <h2 className="bk-h">{g.title}</h2>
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
                  </section>
                ))}
                <label className="bk-note">
                  <input type="checkbox" checked={stain} onChange={e => setStain(e.target.checked)} /> Some items have deep stains
                  <small>Deep stains cost extra. We will tell you the amount before you pay.</small>
                </label>
                <p className="bk-note">
                  {count > MIN_PIECES ? 'Free customized brand nylon is included with this order.'
                    : `Minimum order is ${MIN_PIECES} pieces. Order more than ${MIN_PIECES} for a free customized brand nylon.`}
                </p>
              </>
            ) : (
              <p className="bk-note">We price this service after you send your details. You will see the quote before you pay.</p>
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
            <Review svcName={opt?.name ?? ''} lines={lines} total={total} stain={stain} quote={!cat} info={info} go={go} naira={naira} />
          </>
        )}
        </div>
      </main>

      <div className="bk-bar">
        <div>
          {step === 1 && <strong>{opt ? opt?.name : 'Select a service'}</strong>}
          {step === 2 && cat && <><strong>{count} {count === 1 ? 'piece' : 'pieces'} · Estimated {naira(shown)}</strong>{short > 0 && <small>Add {short} more to reach the minimum</small>}</>}
          {step === 2 && !cat && <strong>Quote on request</strong>}
          {step === 3 && <strong>{opt?.name}{cat ? ` · ${naira(shown)}` : ''}</strong>}
          {step === 4 && <strong>{cat ? `Estimated ${naira(shown)}` : 'Quote on request'}</strong>}
        </div>
        {step < 4
          ? <button className="btn" disabled={!canGo} onClick={next}>Continue</button>
          : <button className="btn" disabled>Confirm booking</button>}
      </div>
    </div>
  )
}
