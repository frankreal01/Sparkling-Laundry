import { services, why, coverage, phone } from '../data/content.js'
import '../home.css'
import hero from '../asset/hero.jpg'
import trust from '../asset/trust.jpg'
import servicesImg from '../asset/services.jpg'

export default function Home() {
  return (
    <div className="hv">
      <header className="top">
        <a className="logo" href="#/"><strong>Sparkling</strong><small>Laundry Services</small></a>
        <nav aria-label="Main">
          <a href="#services">Services</a><a href="#why">Why us</a>
          <a href="#coverage">Coverage</a><a href="#reviews">Reviews</a>
        </nav>
        <a className="btn small" href="#/book">Book Now</a>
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
          <img src={hero} alt="A washing machine in a bright, tidy laundry space" />
        </section>

        <section className="intro wrap">
          <img src={trust} alt="A team member loading industrial machines" loading="lazy" />
          <div>
            <h2>Laundry without the trip</h2>
            <p>Book online, we collect your laundry, clean it, and bring it back neatly packaged. Track your order from the moment you book.</p>
          </div>
        </section>

        <section id="services" className="wrap split">
          <div>
            <h2>What we wash, iron and clean</h2>
            <ul className="services">{services.map(s => <li key={s}>{s}</li>)}</ul>
            <p className="price">Ironing only from ₦300 per piece.</p>
          </div>
          <img src={servicesImg} alt="Freshly folded clothes stacked on a counter" loading="lazy" />
        </section>

        <section id="why" className="wrap">
          <h2>Why choose us</h2>
          <div className="why">{why.map(w => <div key={w.title}><h3>{w.title}</h3><p>{w.text}</p></div>)}</div>
        </section>

        <section className="wrap">
          <div className="todo"><h3>Turnaround time</h3><p>Placeholder: turnaround time is still to be confirmed.</p></div>
        </section>

        <section id="coverage" className="band">
          <div className="wrap"><h2>Service coverage</h2><p>{coverage}</p></div>
        </section>

        <section id="reviews" className="wrap">
          <div className="todo"><h3>Customer reviews</h3><p>Placeholder: real customer reviews will appear here.</p></div>
        </section>

        <section className="wrap final">
          <h2>Ready for fresh clothes?</h2>
          <a className="btn glow" href="#/book">Book Now</a>
        </section>
      </main>

      <footer>
        <span>© Sparkling Laundry Services</span>
        <a href={phone.href}>{phone.label}</a>
      </footer>
    </div>
  )
}
