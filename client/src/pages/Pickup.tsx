import { useState, type ReactNode } from 'react'
import { useCountUp } from '../ui'
import { Icon } from '../components/Icon'
import { reverseGeocode } from '../api'
import '../features.css'

export type Info = {
  handover: 'pickup' | 'dropoff'; ret: 'deliver' | 'collect'; when: 'asap' | 'later'
  date: string; time: string; repeat: boolean; freq: string
  name: string; phone: string; email: string; area: string; address: string; notes: string
  lat: number | null; lng: number | null
}
export type Line = { service: string; name: string; qty: number; sub: number }

export const initialInfo: Info = {
  handover: 'pickup', ret: 'deliver', when: 'asap', date: '', time: '',
  repeat: false, freq: 'Weekly', name: '', phone: '', email: '', area: '', address: '', notes: '', lat: null, lng: null,
}
const needsAddress = (i: Info) => i.handover === 'pickup' || i.ret === 'deliver'
const today = () => new Date().toLocaleDateString('en-CA')

export function validate(i: Info) {
  const e: Partial<Record<keyof Info, string>> = {}
  if (i.name.trim().length < 2) e.name = 'Enter your name'
  const d = i.phone.replace(/\D/g, '')
  if (d.length < 10 || d.length > 13) e.phone = 'Enter a valid phone number'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.email.trim())) e.email = 'Enter a valid email address'
  if (needsAddress(i)) {
    if (!i.area.trim()) e.area = 'Enter your hostel or area'
    if (!i.address.trim()) e.address = 'Enter your room or street address'
  }
  if (i.when === 'later') {
    if (!i.date || i.date < today()) e.date = 'Choose a date from today onwards'
    if (!i.time) e.time = 'Choose a time'
  }
  return e
}

function Choice<T extends string>({ legend, value, onChange, options }: {
  legend: string; value: T; onChange: (v: T) => void; options: { v: T; t: string; s?: string }[]
}) {
  return (
    <fieldset className="bk-fs">
      <legend>{legend}</legend>
      <div className="bk-choices">
        {options.map(o => (
          <label key={o.v} className={'bk-choice' + (value === o.v ? ' on' : '')}>
            <input type="radio" name={legend} checked={value === o.v} onChange={() => onChange(o.v)} />
            <span><strong>{o.t}</strong>{o.s && <small>{o.s}</small>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

type TextKey = 'date' | 'time' | 'name' | 'phone' | 'email' | 'area' | 'address' | 'notes'
type FieldProps = { type?: string; min?: string; placeholder?: string; autoComplete?: string; inputMode?: 'tel' | 'email'; rows?: number }

export function Pickup({ info, set, tried }: { info: Info; set: (p: Partial<Info>) => void; tried: boolean }) {
  const err: Partial<Record<keyof Info, string>> = tried ? validate(info) : {}
  const [geo, setGeo] = useState<'idle' | 'busy' | 'ok' | 'err'>('idle')
  const [geoMsg, setGeoMsg] = useState('')

  // Asks the browser for the customer's location (they approve it), then looks up an address.
  const locate = () => {
    if (!('geolocation' in navigator)) { setGeo('err'); setGeoMsg('Your browser cannot share your location. Please type your address.'); return }
    setGeo('busy')
    setGeoMsg('')
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude, longitude, accuracy } = pos.coords
        try {
          const text = await reverseGeocode(latitude, longitude)
          set({ lat: latitude, lng: longitude, address: text })
          setGeoMsg(`Location added (accurate to about ${Math.round(accuracy)} m). Please check the address and add your room number.`)
        } catch {
          set({ lat: latitude, lng: longitude })
          setGeoMsg('Your location is saved for our rider. Please type your address and room number.')
        }
        setGeo('ok')
      },
      e => {
        setGeo('err')
        setGeoMsg(e.code === 1 ? 'Location permission was denied. Turn it on in your browser settings, or type your address.' : 'We could not get your location. Please type your address.')
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    )
  }
  const field = (id: TextKey, label: string, p: FieldProps = {}) => (
    <div className="bk-field">
      <label htmlFor={id}>{label}</label>
      {p.rows
        ? <textarea id={id} rows={p.rows} placeholder={p.placeholder} value={info[id]} onChange={e => set({ [id]: e.target.value } as Partial<Info>)} />
        : <input id={id} type={p.type} min={p.min} placeholder={p.placeholder} autoComplete={p.autoComplete} inputMode={p.inputMode}
            value={info[id]} onChange={e => set({ [id]: e.target.value } as Partial<Info>)}
            aria-invalid={!!err[id]} aria-describedby={err[id] ? id + '-e' : undefined} />}
      {err[id] && <small id={id + '-e'} className="bk-err">{err[id]}</small>}
    </div>
  )
  return (
    <>
      <Choice legend="How do we get your laundry?" value={info.handover} onChange={v => set({ handover: v })}
        options={[{ v: 'pickup', t: 'We pick it up', s: 'From your door' }, { v: 'dropoff', t: 'I will drop it off', s: 'Bring it to us' }]} />
      <Choice legend="How do you want it back?" value={info.ret} onChange={v => set({ ret: v })}
        options={[{ v: 'deliver', t: 'Deliver to me', s: 'To your door' }, { v: 'collect', t: 'I will collect it', s: 'Pick it up from us' }]} />

      {needsAddress(info) ? (
        <fieldset className="bk-fs">
          <legend>Where?</legend>
          <button type="button" className="bk-locate" onClick={locate} disabled={geo === 'busy'}>
            <Icon name="pin" size={20} />{geo === 'busy' ? 'Finding you…' : info.lat !== null ? 'Update my location' : 'Use my current location'}
          </button>
          {geoMsg && <p className={geo === 'err' ? 'bk-err' : 'bk-hint'} role="status">{geoMsg}</p>}
          {field('area', 'Hostel or area', { placeholder: 'e.g. your hostel name', autoComplete: 'address-level2' })}
          {field('address', 'Room or street address', { placeholder: 'Room number, street, landmark', autoComplete: 'street-address' })}
          <p className="bk-hint">Pickup and delivery charges apply outside the school hostels (Bus Stand and Ifite). We confirm the amount before you pay.</p>
        </fieldset>
      ) : <p className="bk-note">You will drop off and collect your laundry yourself. We will confirm the drop-off location with you.</p>}

      <Choice legend="When?" value={info.when} onChange={v => set({ when: v })}
        options={[{ v: 'asap', t: 'As soon as possible' }, { v: 'later', t: 'Choose a date and time' }]} />
      {info.when === 'later'
        ? <div className="bk-two">{field('date', 'Date', { type: 'date', min: today() })}{field('time', 'Time', { type: 'time' })}</div>
        : <p className="bk-hint">We will confirm the exact time with you.</p>}

      <div className="bk-repeat">
        <div><strong>Repeat this booking</strong><small>Turn on for a recurring booking</small></div>
        <button type="button" role="switch" aria-checked={info.repeat} aria-label="Repeat this booking"
          className={'bk-switch' + (info.repeat ? ' on' : '')} onClick={() => set({ repeat: !info.repeat })}><i /></button>
      </div>
      {info.repeat && (
        <div className="bk-field">
          <label htmlFor="freq">How often</label>
          <select id="freq" value={info.freq} onChange={e => set({ freq: e.target.value })}>
            <option>Weekly</option><option>Every 2 weeks</option><option>Monthly</option>
          </select>
        </div>
      )}

      <fieldset className="bk-fs">
        <legend>Your contact details</legend>
        {field('name', 'Full name', { autoComplete: 'name' })}
        {field('phone', 'Phone number', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', placeholder: '0801 234 5678' })}
        {field('email', 'Email address', { type: 'email', inputMode: 'email', autoComplete: 'email', placeholder: 'you@example.com' })}
        {field('notes', 'Notes for us (optional)', { rows: 3, placeholder: 'Gate, landmark, or anything we should know' })}
      </fieldset>
    </>
  )
}

const fmtDate = (d: string) => new Date(d + 'T00:00').toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' })
const fmtTime = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}` }

export function Review({ services, quotes, lines, total, stain, info, go, naira }: {
  services: string[]; quotes: string[]; lines: Line[]; total: number; stain: boolean; info: Info
  go: (n: number) => void; naira: (n: number) => string
}) {
  const shown = useCountUp(total)
  const Sec = ({ title, step, children }: { title: string; step: number; children: ReactNode }) => (
    <section className="bk-sum">
      <header><h2>{title}</h2><button className="bk-link" onClick={() => go(step)}>Edit</button></header>
      {children}
    </section>
  )
  return (
    <>
      <Sec title="Services and items" step={lines.length ? 2 : 1}>
        <p><strong>{services.join(', ')}</strong></p>
        {services.filter(s => lines.some(l => l.service === s)).map(s => (
          <div key={s}>
            <p className="bk-svc-name">{s}</p>
            {lines.filter(l => l.service === s).map(l => <p className="bk-line" key={l.name}><span>{l.qty} × {l.name}</span><span>{naira(l.sub)}</span></p>)}
          </div>
        ))}
        {quotes.length > 0 && <p>Quote requested for {quotes.join(', ')}. You will see the price before you pay.</p>}
        {lines.length > 0 && (
          <>
            <p className="bk-line bk-total"><span>Estimated total</span><span>{naira(shown)}</span></p>
            <small>Final amount is confirmed at pickup.{stain ? ' Deep-stain charges are confirmed before you pay.' : ''}</small>
          </>
        )}
      </Sec>
      <Sec title="Pickup and delivery" step={3}>
        <p>{info.handover === 'pickup' ? 'We pick up' : 'You drop off'} · {info.ret === 'deliver' ? 'We deliver' : 'You collect'}</p>
        {(info.handover === 'pickup' || info.ret === 'deliver') && <p>{info.address}, {info.area}</p>}
        {info.lat !== null && <p>Current location added</p>}
        <p>{info.when === 'asap' ? 'As soon as possible' : `${fmtDate(info.date)} at ${fmtTime(info.time)}`}{info.repeat ? ` · Repeats ${info.freq.toLowerCase()}` : ''}</p>
      </Sec>
      <Sec title="Contact" step={3}>
        <p>{info.name} · {info.phone}</p><p>{info.email}</p>{info.notes && <p>{info.notes}</p>}
      </Sec>
      <p className="bk-note">Tap Confirm booking to send your request. Online payment with Paystack is coming soon.</p>
    </>
  )
}
