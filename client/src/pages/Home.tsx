import { useEffect, useRef, useState } from 'react'
import { phone, serviceCards, benefits, coverage } from '../data/content'
import { Icon, type IconName } from '../components/Icon'
import { HeroVideo } from '../components/HeroVideo'
import { CoverageFinder } from '../components/CoverageFinder'
import { readAuthHint } from '../authHint'
import { Reveal, useScrolled } from '../ui'
import '../home.css'
import '../auth.css'
import '../hero-video.css'
import '../menu.css'
import trust from '../asset/trust.jpg'
import servicesImg from '../asset/services.jpg'

const DRAWER_ICONS: IconName[] = ['shirt', 'shield', 'pin', 'star']
const NAV = [['Services', '#services'], ['Why Us', '#why'], ['Coverage', '#coverage'], ['Reviews', '#reviews']] as const

export default function Home() {
  const [open, setOpen] = useState(false)
  const scrolled = useScrolled()
  const hint = readAuthHint()
  const close = () => setOpen(false)
  const bar = useRef<HTMLDivElement>(null)

  // Thin reading-progress line under the header
  useEffect(() => {
    const on = () => {
      const el = document.documentElement
      const p = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)
      bar.current?.style.setProperty('--p', String(Math.min(1, Math.max(0, p))))
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <div className="hx">
      <header className={`hx-head${scrolled ? ' is-scrolled' : ''}`}>
        <div className="hx-wrap hx-bar">
          <a className="hx-brand" href="#/" aria-label="Sparkling Laundry Services, home"><strong>Sparkling</strong><small>Laundry Services</small></a>
          <nav className="hx-nav" aria-label="Main">{NAV.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
          <a className="hx-btn hx-primary hx-glow hx-book" href="#/book">Book Now</a>
          <a className="hx-account" href={hint ? '#/account' : '#/signin'} aria-label={hint ? 'My account' : 'Sign in'}><Icon name="user" size={20} /><span>{hint ? 'Account' : 'Sign in'}</span></a>
          <button className="hx-burger" aria-label="Open menu" aria-expanded={open} aria-controls="hx-drawer" onClick={() => setOpen(true)}><Icon name="menu" size={24} /></button>
        </div>
        <div className="hx-progress" ref={bar} aria-hidden="true" />
      </header>

      <div className={`hx-scrim${open ? ' open' : ''}`} onClick={close} />
      <aside id="hx-drawer" className={`hx-drawer${open ? ' open' : ''}`} aria-label="Menu">
        <button className="hx-close" aria-label="Close menu" onClick={close}><Icon name="close" size={24} /></button>
        <a href="#/" onClick={close}><Icon name="home" size={20} />Home</a>
        {NAV.map(([t, h], i) => <a key={h} href={h} onClick={close}><Icon name={DRAWER_ICONS[i]} size={20} />{t}</a>)}
        {hint && <a href="#/orders" onClick={close}><Icon name="orders" size={20} />My orders</a>}
        <a href={hint ? '#/account' : '#/signin'} onClick={close}><Icon name="user" size={20} />{hint ? 'My account' : 'Sign in'}</a>
        <a className="hx-btn hx-primary hx-glow" href="#/book" onClick={close}>Book Now</a>
        <a className="hx-drawer-phone" href={phone.href}><Icon name="phone" size={18} /> {phone.label}</a>
      </aside>

      <main>
        <section className="hx-hero hx-dark">
          <HeroVideo />
          <div className="hx-wrap hx-hero-grid">
            <div className="hx-hero-copy">
              <h1>Stay clean, stay sparkling.</h1>
              <p>Professional laundry care, collected from your doorstep and returned neatly packaged.</p>
              <div className="hx-cta">
                <a className="hx-btn hx-light hx-glow" href="#/book">Book Now</a>
                <a className="hx-btn hx-ghost" href="#services">See Our Services</a>
              </div>
            </div>
          </div>
        </section>

        <section className="hx-sec">
          <div className="hx-wrap hx-split">
            <Reveal><img className="hx-img" src={trust} alt="A team member checking a freshly pressed shirt" loading="lazy" decoding="async" /></Reveal>
            <Reveal delay={100} className="hx-text">
              <h2>Laundry without the trip</h2>
              <p>Book online and we collect your laundry from your door, clean it with care, and bring it back neatly packaged. Track your order from the moment you book.</p>
              <ul className="hx-ticks">
                {['Collected from your doorstep', 'Professionally cleaned and pressed', 'Returned neatly packaged'].map(t => <li key={t}><Icon name="check" size={18} />{t}</li>)}
              </ul>
            </Reveal>
          </div>
        </section>

        <section id="services" className="hx-sec hx-soft">
          <div className="hx-wrap">
            <Reveal className="hx-head2"><h2>Everything your laundry needs</h2><p>Choose a service when you book. Prices are shown only where confirmed.</p></Reveal>
            <div className="hx-grid hx-services">
              {serviceCards.map((s, i) => (
                <Reveal key={s.title} delay={(i % 3) * 80}>
                  <a className="hx-card" href="#/book">
                    <span className="hx-ico"><Icon name={s.icon} /></span>
                    <span className="hx-card-body"><strong>{s.title}</strong><span>{s.blurb}</span><em className={s.priced ? 'is-price' : ''}>{s.note}</em></span>
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="why" className="hx-sec">
          <div className="hx-wrap">
            <Reveal className="hx-head2"><h2>Why choose Sparkling</h2></Reveal>
            <div className="hx-grid hx-benefits">
              {benefits.map((b, i) => (
                <Reveal key={b.title} delay={i * 100}>
                  <div className="hx-card hx-benefit"><span className="hx-ico"><Icon name={b.icon} /></span><h3>{b.title}</h3><p>{b.text}</p></div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="coverage" className="hx-sec hx-soft">
          <div className="hx-wrap">
            <Reveal className="hx-head2"><h2>Where we collect and deliver</h2></Reveal>
            <Reveal><CoverageFinder /></Reveal>
            <div className="hx-grid hx-areas">
              {coverage.areas.map(a => (
                <Reveal key={a.name}><div className="hx-card hx-benefit"><span className="hx-ico"><Icon name="pin" /></span><h3>{a.name}</h3><p>{a.text}</p></div></Reveal>
              ))}
            </div>
            <Reveal><p className="hx-note">{coverage.note} <a href={phone.href}>{phone.label}</a></p></Reveal>
          </div>
        </section>

        <section id="reviews" className="hx-sec">
          <div className="hx-wrap">
            <Reveal className="hx-head2"><h2>Customer reviews</h2></Reveal>
            <Reveal><div className="hx-empty"><Icon name="star" size={26} /><strong>Reviews are coming soon</strong><p>We will share real feedback from real customers here.</p></div></Reveal>
          </div>
        </section>

        <section className="hx-sec hx-tight">
          <div className="hx-wrap">
            <Reveal>
              <div className="hx-final hx-dark">
                <div><h2>Ready to get your laundry done?</h2><p>Book in a few taps. We handle the rest.</p><a className="hx-btn hx-light hx-glow" href="#/book">Book Now</a></div>
                <img className="hx-img" src={servicesImg} alt="Pressed shirts, a suit and folded linens" loading="lazy" decoding="async" />
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="hx-foot hx-dark">
        <div className="hx-wrap hx-foot-grid">
          <div><a className="hx-brand" href="#/"><strong>Sparkling</strong><small>Laundry Services</small></a><p>Professional laundry care, collected from your doorstep and returned neatly packaged.</p></div>
          <nav aria-label="Footer"><h3>Explore</h3>{NAV.map(([t, h]) => <a key={h} href={h}>{t}</a>)}<a href="#/book">Book Now</a></nav>
          <div><h3>Contact</h3><a href={phone.href}>{phone.label}</a><h3>Service area</h3><p>Collection and delivery across all hostels and beyond. Charges apply outside school hostels (Bus Stand and Ifite).</p></div>
        </div>
        <div className="hx-wrap hx-copy">© {new Date().getFullYear()} Sparkling Laundry Services</div>
      </footer>
    </div>
  )
}
