import { useState } from 'react'
import { services, why, coverage, phone } from '../data/content'
import { Reveal, useScrolled } from '../ui'
import '../home.css'
import hero from '../asset/hero.jpg'
import trust from '../asset/trust.jpg'
import servicesImg from '../asset/services.jpg'

const NAV = [['Services', '#services'], ['Why us', '#why'], ['Coverage', '#coverage'], ['Reviews', '#reviews']] as const

export default function Home() {
  const [open, setOpen] = useState(false)
  const scrolled = useScrolled()

  return (
    <div className="hv">
      <header className={`top${scrolled ? ' scrolled' : ''}`}>
        <a className="logo" href="#/"><strong>Sparkling</strong><small>Laundry Services</small></a>
        <nav id="menu" aria-label="Main" className={open ? 'open' : ''}>
          {NAV.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        </nav>
        <a className="btn small" href="#/book">Book Now</a>
        <button className="burger" aria-label="Menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(o => !o)}><i /><i /></button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <h1>Stay clean, stay sparkling.</h1>
            <p>Student-friendly laundry and ironing, collected from your door and returned neatly packaged.</p>
            <div className="cta">
              <a className="btn glow" href="#/book">Book Now</a>
              <a className="textlink" href="#services">See our services</a>
            </div>
          </div>
          <img src={hero} alt="Neatly folded white shirts in front of washing machines" />
        </section>

        <section className="intro wrap">
          <Reveal><img src={trust} alt="A team member checking a freshly pressed shirt" loading="lazy" /></Reveal>
          <Reveal delay={120}>
            <h2>Laundry without the trip</h2>
            <p>Book online, we collect your laundry, clean it, and bring it back neatly packaged. Track your order from the moment you book.</p>
          </Reveal>
        </section>

        <section id="services" className="wrap split">
          <Reveal>
            <h2>What we wash, iron and clean</h2>
            <ul className="services">{services.map(s => <li key={s}>{s}</li>)}</ul>
            <p className="price">Ironing only from ₦300 per piece.</p>
          </Reveal>
          <Reveal delay={120}><img src={servicesImg} alt="Pressed shirts, a suit and folded linens" loading="lazy" /></Reveal>
        </section>

        <section id="why" className="wrap">
          <Reveal><h2>Why choose us</h2></Reveal>
          <div className="why">{why.map((w, i) => <Reveal key={w.title} delay={i * 120}><h3>{w.title}</h3><p>{w.text}</p></Reveal>)}</div>
        </section>

        <section className="wrap">
          <Reveal><div className="todo"><h3>Turnaround time</h3><p>Placeholder: turnaround time is still to be confirmed.</p></div></Reveal>
        </section>

        <section id="coverage" className="band">
          <div className="wrap"><Reveal><h2>Service coverage</h2><p>{coverage}</p></Reveal></div>
        </section>

        <section id="reviews" className="wrap">
          <Reveal><div className="todo"><h3>Customer reviews</h3><p>Placeholder: real customer reviews will appear here.</p></div></Reveal>
        </section>

        <section className="wrap final">
          <Reveal><h2>Ready for fresh clothes?</h2><a className="btn glow" href="#/book">Book Now</a></Reveal>
        </section>
      </main>

      <footer>
        <span>© Sparkling Laundry Services</span>
        <a href={phone.href}>{phone.label}</a>
      </footer>
    </div>
  )
}
