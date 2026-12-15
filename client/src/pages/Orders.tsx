import { useCallback, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../supabase'
import { naira } from '../data/pricing'
import { TabBar } from '../components/TabBar'
import '../auth.css'
import '../orders.css'

type Order = {
  id: string; reference: string; status: string; payment_status: string
  estimated_total: number; final_total: number | null; created_at: string
  handover: string; return_method: string; schedule_type: string
  scheduled_date: string | null; scheduled_time: string | null
  is_recurring: boolean; repeat_frequency: string | null; area: string | null; address: string | null
  booking_items: { id: string; item_name: string; service_name: string; quantity: number; line_total: number }[]
}

const LABEL: Record<string, string> = {
  booked: 'Booked', picked_up: 'Picked up', processing: 'Processing', ready: 'Ready',
  out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled',
}
const NOW: Record<string, string> = {
  booked: 'We have your booking and will confirm the details with you.',
  picked_up: 'Your laundry is with us.',
  processing: 'Your laundry is being cleaned.',
  ready: 'Your order is ready.',
  out_for_delivery: 'Your order is on its way to you.',
  delivered: 'Delivered. Thank you for choosing Sparkling.',
  cancelled: 'This order was cancelled.',
}
const FLOW = ['booked', 'picked_up', 'processing', 'ready', 'out_for_delivery', 'delivered']

// The steps differ a little for drop-off and self-collection orders.
function stepsFor(o: Order) {
  return FLOW.filter(k => k !== 'out_for_delivery' || o.return_method === 'deliver').map(k => ({
    key: k,
    label: k === 'picked_up' ? (o.handover === 'pickup' ? 'Picked up' : 'Received')
      : k === 'ready' && o.return_method === 'collect' ? 'Ready for collection' : LABEL[k],
  }))
}
const when = (iso: string) => new Date(iso).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export default function Orders() {
  const [session, setSession] = useState<Session | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [tab, setTab] = useState<'active' | 'past'>('active')

  useEffect(() => {
    document.title = 'My orders | Sparkling Laundry'
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) window.location.hash = '#/signin'
      else setSession(data.session)
    })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { if (!s) window.location.hash = '#/signin' })
    return () => data.subscription.unsubscribe()
  }, [])

  const load = useCallback(async (quiet: boolean) => {
    if (!quiet) setState('loading')
    const { data, error } = await supabase.from('bookings')
      .select('id,reference,status,payment_status,estimated_total,final_total,created_at,handover,return_method,schedule_type,scheduled_date,scheduled_time,is_recurring,repeat_frequency,area,address,booking_items(id,item_name,service_name,quantity,line_total)')
      .order('created_at', { ascending: false })
    if (error) { if (!quiet) setState('error'); return }
    setOrders((data ?? []) as Order[])
    setState('ready')
  }, [])

  useEffect(() => {
    if (!session) return
    void load(false)
    // Keep the page fresh while it is open.
    const t = window.setInterval(() => { if (document.visibilityState === 'visible') void load(true) }, 60000)
    return () => window.clearInterval(t)
  }, [session, load])

  const active = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled')
  const past = orders.filter(o => o.status === 'delivered' || o.status === 'cancelled')
  const shown = tab === 'active' ? active : past

  return (
    <div className="ac">
      <header className="ac-hero ac-slim">
        <div className="ac-wrap"><h1 className="od-title">My orders</h1><p className="ac-mail">Follow each order from booking to delivery.</p></div>
      </header>
      <main className="ac-wrap ac-main">
        <div className="od-tabs" role="group" aria-label="Order filter">
          <button aria-pressed={tab === 'active'} onClick={() => setTab('active')}>Active {active.length || ''}</button>
          <button aria-pressed={tab === 'past'} onClick={() => setTab('past')}>Past {past.length || ''}</button>
          <button className="od-refresh" onClick={() => load(false)}>Refresh</button>
        </div>
        {(!session || state === 'loading') && <p className="au-center" role="status">Loading your orders…</p>}
        {state === 'error' && <p className="au-error" role="alert">Could not load your orders. Please refresh.</p>}
        {state === 'ready' && shown.length === 0 && (
          <p className="au-empty">{tab === 'active' ? 'No active orders. Book a pickup and it will show up here.' : 'No past orders yet.'}</p>
        )}
        {state === 'ready' && shown.map((o, i) => <OrderCard key={o.id} o={o} startOpen={tab === 'active' && i === 0} />)}
      </main>
      <TabBar active="orders" />
    </div>
  )
}

function OrderCard({ o, startOpen }: { o: Order; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen)
  const steps = stepsFor(o)
  const idx = o.status === 'cancelled' ? -1 : Math.max(0, steps.findIndex(s => s.key === o.status))
  const pct = o.status === 'cancelled' ? 0 : (idx / (steps.length - 1)) * 100
  const total = o.final_total ?? o.estimated_total
  const needsAddress = o.handover === 'pickup' || o.return_method === 'deliver'

  return (
    <article className="od-card">
      <button className="od-head" aria-expanded={open} onClick={() => setOpen(v => !v)}>
        <span className="od-top"><strong>{o.reference}</strong><span className={`au-pill s-${o.status}`}>{LABEL[o.status] ?? o.status}</span></span>
        <p className="od-now">{NOW[o.status] ?? ''}</p>
        <div className="od-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
        <p className="od-sub">Booked {when(o.created_at)} · {total ? naira(total) : 'Quote on request'}</p>
      </button>
      {open && (
        <div className="od-body">
          {o.status === 'cancelled' ? <p className="od-cancel">This order was cancelled.</p> : (
            <ol className="od-steps" aria-label="Order progress">
              {steps.map((s, n) => (
                <li key={s.key} className={n < idx ? 'done' : n === idx ? (o.status === 'delivered' ? 'done' : 'now') : ''} aria-current={n === idx ? 'step' : undefined}>
                  <span>{s.label}{s.key === 'booked' && <small>{when(o.created_at)}</small>}</span>
                </li>
              ))}
            </ol>
          )}
          <div className="od-lines">
            {o.booking_items.map(i => <p className="od-line" key={i.id}><span>{i.quantity} × {i.item_name}</span><span>{naira(i.line_total)}</span></p>)}
            <p className="od-line"><strong>{o.final_total ? 'Final total' : 'Estimated total'}</strong><strong>{total ? naira(total) : 'Quote on request'}</strong></p>
          </div>
          <p className="od-sub">Payment: {o.payment_status === 'paid' ? 'Paid' : o.payment_status === 'refunded' ? 'Refunded' : 'Not paid yet'}</p>
          <p className="od-sub">{o.schedule_type === 'asap' ? 'As soon as possible' : `${o.scheduled_date} at ${o.scheduled_time?.slice(0, 5)}`}{o.is_recurring && o.repeat_frequency ? ` · Repeats ${o.repeat_frequency.toLowerCase()}` : ''}</p>
          {needsAddress && <p className="od-sub">{o.address}, {o.area}</p>}
        </div>
      )}
    </article>
  )
}
