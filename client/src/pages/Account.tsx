import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../supabase'
import { naira } from '../data/pricing'
import { Icon } from '../components/Icon'
import '../auth.css'

const LABEL: Record<string, string> = {
  booked: 'Booked', picked_up: 'Picked up', processing: 'Processing', ready: 'Ready',
  out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled',
}
type Order = {
  id: string; reference: string; status: string; estimated_total: number; final_total: number | null
  created_at: string; is_recurring: boolean; repeat_frequency: string | null
  booking_items: { item_name: string; quantity: number }[]
}
const date = (iso: string) => new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })

export default function Account() {
  const [session, setSession] = useState<Session | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    document.title = 'My account | Sparkling Laundry'
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) window.location.hash = '#/signin'
      else setSession(data.session)
    })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { if (!s) window.location.hash = '#/signin' })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return
    supabase.from('bookings')
      .select('id,reference,status,estimated_total,final_total,created_at,is_recurring,repeat_frequency,booking_items(item_name,quantity)')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) { setState('error'); return }
        setOrders((data ?? []) as Order[])
        setState('ready')
      })
  }, [session])

  if (!session) return <div className="au"><p className="au-center" role="status">Loading…</p></div>

  const meta = session.user.user_metadata ?? {}
  const full = String(meta.full_name ?? meta.name ?? '') || (session.user.email ?? '').split('@')[0]
  const first = full.split(' ')[0]
  const repeats = orders.filter(o => o.is_recurring)

  const card = (o: Order) => (
    <article className="ac-order" key={o.id}>
      <div className="ac-row"><strong>{o.reference}</strong><span className={`au-pill s-${o.status}`}>{LABEL[o.status] ?? o.status}</span></div>
      <p className="au-muted">
        {date(o.created_at)}{o.is_recurring && o.repeat_frequency ? ` · Repeats ${o.repeat_frequency.toLowerCase()}` : ''}
      </p>
      <p>{o.booking_items.slice(0, 3).map(i => `${i.quantity} × ${i.item_name}`).join(', ')}{o.booking_items.length > 3 ? ` and ${o.booking_items.length - 3} more` : ''}</p>
      <p className="ac-total">{o.final_total ?? o.estimated_total ? naira(o.final_total ?? o.estimated_total) : 'Quote on request'}</p>
    </article>
  )

  return (
    <div className="ac">
      <header className="ac-hero">
        <div className="ac-wrap">
          <div className="ac-row">
            <div><p className="ac-hi">Hi, {first}</p><p className="ac-mail">{session.user.email}</p></div>
            <button className="ac-out" onClick={() => supabase.auth.signOut().then(() => { window.location.hash = '#/' })}>Sign out</button>
          </div>
          <a className="ac-book" href="#/book"><span>Book a pickup</span><Icon name="arrow" size={20} /></a>
        </div>
      </header>

      <main className="ac-wrap ac-main">
        {state === 'loading' && <p className="au-center" role="status">Loading your orders…</p>}
        {state === 'error' && <p className="au-error" role="alert">Could not load your orders. Please refresh.</p>}
        {state === 'ready' && (
          <>
            <section>
              <h2>Repeat bookings</h2>
              {repeats.length === 0 ? <p className="au-empty">No repeat bookings yet. Turn on “Repeat this booking” when you book.</p> : repeats.map(card)}
            </section>
            <section>
              <h2>Your orders</h2>
              {orders.length === 0 ? <p className="au-empty">No orders yet. Your bookings will appear here once you book while signed in.</p> : orders.map(card)}
            </section>
          </>
        )}
      </main>

      <nav className="ac-nav" aria-label="Account">
        <a href="#/"><Icon name="home" size={24} /><span>Home</span></a>
        <a href="#/book"><Icon name="calendar" size={24} /><span>Book</span></a>
        <a href="#/account" aria-current="page"><Icon name="user" size={24} /><span>Account</span></a>
      </nav>
    </div>
  )
}
