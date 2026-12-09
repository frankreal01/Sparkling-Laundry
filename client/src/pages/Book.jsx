import { useState } from 'react'
import { options, catalog, naira, MIN_PIECES } from '../data/pricing.js'
import { phone } from '../data/content.js'
import '../book.css'

export default function Book() {
  const [step, setStep] = useState(1)
  const [svc, setSvc] = useState(null)
  const [qty, setQty] = useState({})
  const [stain, setStain] = useState(false)

  const opt = options.find(o => o.id === svc)
  const cat = opt && catalog[opt.id]
  const rows = cat ? cat.groups.flatMap(g => g.items) : []
  const count = rows.reduce((n, r) => n + (qty[r.id] || 0), 0)
  const total = rows.reduce((n, r) => n + (qty[r.id] || 0) * r.price, 0)
  const short = cat ? Math.max(0, MIN_PIECES - count) : 0
  const canGo = step === 1 ? !!svc : cat ? short === 0 : true

  const bump = (id, d) => setQty(q => ({ ...q, [id]: Math.max(0, (q[id] || 0) + d) }))
  const pick = id => { setSvc(id); setQty({}); setStain(false) }

  return (
    <div className="bk">
      <header className="bk-top">
        <a href="#/">Sparkling Laundry</a>
        <a href={phone.href}>Call {phone.label}</a>
      </header>

      <main className="bk-main">
        <div className="bk-steps" role="img" aria-label={`Step ${step} of 4`}>
          {[1, 2, 3, 4].map(n => <span key={n} className={n <= step ? 'on' : ''} />)}
        </div>

        {step === 1 && (
          <>
            <h1>What do you need today?</h1>
            <p className="bk-sub">Choose a service. You can review everything before you confirm.</p>
            <div className="bk-grid">
              {options.map(o => (
                <button key={o.id} className="bk-card" aria-pressed={svc === o.id} onClick={() => pick(o.id)}>
                  <span><strong>{o.name}</strong>{o.note && <small>{o.note}</small>}</span>
                  {o.quote && <span className="bk-tag">Get a quote</span>}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <button className="bk-link" onClick={() => setStep(1)}>Back to services</button>
            <h1>{opt.name}</h1>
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
                          <output aria-live="polite">{qty[r.id] || 0}</output>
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
            <button className="bk-link" onClick={() => setStep(2)}>Back to items</button>
            <h1>Pickup details</h1>
            <p className="bk-note">Address, schedule and recurring booking are the next screens to build. No order has been created.</p>
          </>
        )}
      </main>

      {step < 3 && (
        <div className="bk-bar">
          <div>
            {step === 1 && <strong>{opt ? opt.name : 'Select a service'}</strong>}
            {step === 2 && cat && <><strong>{count} {count === 1 ? 'piece' : 'pieces'} · Estimated {naira(total)}</strong>{short > 0 && <small>Add {short} more to reach the minimum</small>}</>}
            {step === 2 && !cat && <strong>Quote on request</strong>}
          </div>
          <button className="btn" disabled={!canGo} onClick={() => setStep(step + 1)}>Continue</button>
        </div>
      )}
    </div>
  )
}
