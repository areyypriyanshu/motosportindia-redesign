import { useEffect, useMemo, useState } from 'react'
import JobOrder from './JobOrder.jsx'
import { SERVICES, PARTS, CARS, GALLERY, PHONE_DISPLAY, PHONE_TEL, waLink } from './data.js'

const PAGES = [
  { route: '', label: 'Home' },
  { route: 'services', label: 'Services' },
  { route: 'spare-parts', label: 'Spare Parts' },
  { route: 'second-hand-cars', label: 'Second-hand Cars' },
  { route: 'contact', label: 'Contact' },
  { route: 'job-order', label: 'Job Order' },
]

function useHashRoute() {
  const [route, setRoute] = useState(() => location.hash.replace(/^#\/?/, ''))
  useEffect(() => {
    const onChange = () => {
      setRoute(location.hash.replace(/^#\/?/, ''))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

// DEMO tracking only: events are stored in this browser's localStorage so the
// concept can be shown. Real owner notifications need a backend (see Owner view).
function track(action, type, name) {
  try {
    const events = JSON.parse(localStorage.getItem('msi-track') || '[]')
    events.unshift({ ts: new Date().toISOString(), action, type, name })
    localStorage.setItem('msi-track', JSON.stringify(events.slice(0, 200)))
  } catch (e) { /* storage unavailable */ }
}

function WhatsAppButton({ item, type, detail }) {
  const message = type === 'part'
    ? `Hi MOTOSPORTINDIA, I saw the ${item.name} (${detail}) on your website. Is it available? What is the price?`
    : `Hi MOTOSPORTINDIA, I saw the ${item.name} (${detail}) on your website. Is it still available? What is the price?`
  return (
    <a
      className="btn btn-wa"
      href={waLink(message)}
      target="_blank"
      rel="noreferrer"
      onClick={() => track('WhatsApp enquiry', type, item.name)}
    >
      Ask on WhatsApp
    </a>
  )
}

function Header({ route, theme, toggleTheme }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="header">
      <a className="brand" href="#/">
        MOTO<span>SPORT</span>INDIA
      </a>
      <button className="menu-btn" aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
      <nav className={open ? 'nav open' : 'nav'}>
        {PAGES.map((p) => (
          <a
            key={p.route}
            href={`#/${p.route}`}
            className={route === p.route ? 'active' : ''}
            onClick={() => setOpen(false)}
          >
            {p.label}
          </a>
        ))}
        <a href={PHONE_TEL} className="nav-call">Call {PHONE_DISPLAY}</a>
      </nav>
      <button
        className="theme-btn"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
      >
        {theme === 'dark' ? '☀' : '☾'}
      </button>
    </header>
  )
}

function Home() {
  return (
    <main>
      <section className="hero">
        <img src="https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=1800&q=80&auto=format&fit=crop" alt="Car engine bay at the workshop" />
        <div className="hero-text">
          <p className="kicker">Wadghar, Panvel</p>
          <h1>Service you can trust. Parts you can ask for.</h1>
          <p>Auto repair, new tyres, modification and accessories, plus spare parts and second-hand cars. Prices are confirmed by the owner on WhatsApp, no guesswork.</p>
          <div className="hero-cta">
            <a className="btn btn-accent" href="#/spare-parts">Browse Spare Parts</a>
            <a className="btn btn-ghost" href="#/services">Our Services</a>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>What we do</h2>
        <div className="grid">
          {SERVICES.slice(0, 3).map((s) => (
            <article className="card" key={s.name}>
              <img src={s.image} alt={s.name} loading="lazy" />
              <h3>{s.name}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
        <p className="more"><a href="#/services">See all services →</a></p>
      </section>

      <section className="section band">
        <h2>Looking for a part or a car?</h2>
        <p>We list spare parts and second-hand cars here. Tap WhatsApp on any listing and the message is written for you. The owner replies with availability and price.</p>
        <div className="hero-cta">
          <a className="btn btn-accent" href="#/spare-parts">Spare Parts</a>
          <a className="btn btn-ghost" href="#/second-hand-cars">Second-hand Cars</a>
        </div>
      </section>

      <section className="section">
        <h2>Modified cars</h2>
        <p className="muted">Gallery photos are placeholders for the workshop's own work photos.</p>
        <div className="gallery">
          {GALLERY.map((src, i) => <img key={i} src={src} alt="Modified car" loading="lazy" />)}
        </div>
      </section>
    </main>
  )
}

function Services() {
  return (
    <main className="section page">
      <p className="kicker">Autoshop</p>
      <h1>Services</h1>
      <p className="lead">Friendly, honest car services in Panvel. Call or WhatsApp before you come and we will tell you what the job needs.</p>
      <div className="grid">
        {SERVICES.map((s) => (
          <article className="card" key={s.name}>
            <img src={s.image} alt={s.name} loading="lazy" />
            <h3>{s.name}</h3>
            <p>{s.text}</p>
            <a
              className="btn btn-wa"
              href={waLink(`Hi MOTOSPORTINDIA, I want to enquire about ${s.name}. Please share details.`)}
              target="_blank" rel="noreferrer"
              onClick={() => track('WhatsApp enquiry', 'service', s.name)}
            >
              Ask on WhatsApp
            </a>
          </article>
        ))}
      </div>
    </main>
  )
}

function PartCard({ part }) {
  const [viewed, setViewed] = useState(false)
  return (
    <article className="card">
      <img src={part.image} alt={part.name} loading="lazy" />
      <p className="tag">{part.category}</p>
      <h3>{part.name}</h3>
      <p className="muted">Fits: {part.fitment}</p>
      <p className="muted">{part.condition}</p>
      <p className="enquiry-note">Price on enquiry</p>
      {viewed && <p className="viewed-note">Enquiry noted in the owner-view demo. Tap WhatsApp and the owner gets your message with this part's name.</p>}
      <div className="card-actions">
        <button
          className="btn btn-ghost"
          onClick={() => { setViewed(true); track('Viewed listing', 'part', part.name) }}
        >
          View
        </button>
        <WhatsAppButton item={part} type="part" detail={part.fitment} />
      </div>
    </article>
  )
}

function SpareParts() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [model, setModel] = useState('All')
  const categories = ['All', ...new Set(PARTS.map((p) => p.category))]
  const models = ['All', 'Swift', 'i20', 'Baleno', 'City', 'Creta', 'Nexon', 'Scorpio']
  const shown = useMemo(() => PARTS.filter((p) =>
    (category === 'All' || p.category === category) &&
    (model === 'All' || p.fitment.toLowerCase().includes(model.toLowerCase())) &&
    (`${p.name} ${p.fitment} ${p.category}`.toLowerCase().includes(query.toLowerCase()))
  ), [query, category, model])

  return (
    <main className="section page">
      <p className="kicker">Sample listings</p>
      <h1>Spare Parts</h1>
      <p className="lead">Prices are not shown here on purpose. Tap WhatsApp on a part and the owner confirms availability and price directly.</p>
      <div className="filters">
        <input type="search" placeholder="Search part or car model" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search spare parts" />
        <div className="chips">
          {categories.map((c) => (
            <button key={c} className={category === c ? 'chip active' : 'chip'} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
        <div className="chips">
          {models.map((m) => (
            <button key={m} className={model === m ? 'chip active' : 'chip'} onClick={() => setModel(m)}>{m === 'All' ? 'All cars' : m}</button>
          ))}
        </div>
      </div>
      {shown.length === 0 ? (
        <div className="empty">
          <p>No sample part matches. Ask the owner, stock changes daily.</p>
          <a className="btn btn-wa" href={waLink('Hi MOTOSPORTINDIA, I am looking for a spare part. Can you help?')} target="_blank" rel="noreferrer">Ask on WhatsApp</a>
        </div>
      ) : (
        <div className="grid">{shown.map((p) => <PartCard key={p.id} part={p} />)}</div>
      )}
    </main>
  )
}

function CarCard({ car }) {
  const [viewed, setViewed] = useState(false)
  return (
    <article className="card">
      <img src={car.image} alt={car.name} loading="lazy" />
      <p className="tag">{car.body} · {car.fuel}</p>
      <h3>{car.name} ({car.year})</h3>
      <p className="muted">{car.km} driven</p>
      <p className="muted">{car.note}</p>
      <p className="enquiry-note">Price on enquiry</p>
      {viewed && <p className="viewed-note">Enquiry noted in the owner-view demo. Tap WhatsApp and the owner gets your message with this car's name.</p>}
      <div className="card-actions">
        <button
          className="btn btn-ghost"
          onClick={() => { setViewed(true); track('Viewed listing', 'car', car.name) }}
        >
          View
        </button>
        <WhatsAppButton item={car} type="car" detail={`${car.year}, ${car.fuel}, ${car.km}`} />
      </div>
    </article>
  )
}

function Cars() {
  const [query, setQuery] = useState('')
  const [fuel, setFuel] = useState('All')
  const [body, setBody] = useState('All')
  const shown = useMemo(() => CARS.filter((c) =>
    (fuel === 'All' || c.fuel === fuel) &&
    (body === 'All' || c.body === body) &&
    (`${c.name} ${c.year} ${c.fuel} ${c.body}`.toLowerCase().includes(query.toLowerCase()))
  ), [query, fuel, body])

  return (
    <main className="section page">
      <p className="kicker">Sample listings</p>
      <h1>Second-hand Cars</h1>
      <p className="lead">Cars available through the workshop. Price and test-drive details come from the owner on WhatsApp.</p>
      <div className="filters">
        <input type="search" placeholder="Search car" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search second-hand cars" />
        <div className="chips">
          {['All', 'Petrol', 'Diesel'].map((f) => (
            <button key={f} className={fuel === f ? 'chip active' : 'chip'} onClick={() => setFuel(f)}>{f}</button>
          ))}
        </div>
        <div className="chips">
          {['All', 'Hatchback', 'Sedan', 'SUV'].map((b) => (
            <button key={b} className={body === b ? 'chip active' : 'chip'} onClick={() => setBody(b)}>{b}</button>
          ))}
        </div>
      </div>
      {shown.length === 0 ? (
        <div className="empty">
          <p>No sample car matches. Tell the owner what you are looking for.</p>
          <a className="btn btn-wa" href={waLink('Hi MOTOSPORTINDIA, I am looking for a second-hand car. Can you help?')} target="_blank" rel="noreferrer">Ask on WhatsApp</a>
        </div>
      ) : (
        <div className="grid">{shown.map((c) => <CarCard key={c.id} car={c} />)}</div>
      )}
    </main>
  )
}

function Contact() {
  return (
    <main className="section page">
      <p className="kicker">Visit or message</p>
      <h1>Contact</h1>
      <div className="contact-grid">
        <div className="card pad">
          <h3>Workshop</h3>
          <p>MOTOSPORTINDIA<br />Wadghar, Panvel-410206<br />Dist. Raigad, Maharashtra</p>
          <p><a href="https://www.google.com/maps/search/?api=1&query=MOTOSPORTINDIA+Wadghar+Panvel+410206" target="_blank" rel="noreferrer">Get directions →</a></p>
        </div>
        <div className="card pad">
          <h3>Call or WhatsApp</h3>
          <p className="big-phone">{PHONE_DISPLAY}</p>
          <div className="card-actions">
            <a className="btn btn-accent" href={PHONE_TEL}>Call now</a>
            <a className="btn btn-wa" href={waLink('Hi MOTOSPORTINDIA, I have an enquiry.')} target="_blank" rel="noreferrer">WhatsApp</a>
          </div>
          <p className="muted">For a spare part or car, use the WhatsApp button on that listing so the owner knows exactly which item you mean.</p>
        </div>
      </div>
    </main>
  )
}

function OwnerDemo() {
  const [events, setEvents] = useState(() => {
    try { return JSON.parse(localStorage.getItem('msi-track') || '[]') } catch (e) { return [] }
  })
  const clear = () => { localStorage.removeItem('msi-track'); setEvents([]) }
  return (
    <main className="section page">
      <p className="kicker">Demo only</p>
      <h1>Owner view</h1>
      <p className="lead">This shows the concept: every listing view and WhatsApp click is logged with time and item, so the owner can see what people are interested in.</p>
      <div className="notice">
        <strong>Honest limit of this demo:</strong> events are stored only in this browser, and anonymous visitors cannot be identified or notified from a frontend alone. The real version needs a small backend: the site sends each view/click to an API (for example <code>POST /api/track</code>), the owner sees them in a dashboard and gets a WhatsApp or email notification. The visitor's identity arrives naturally when they send the WhatsApp message, or if they leave a name and phone number in an enquiry form.
      </div>
      {events.length === 0 ? (
        <p className="muted">No events yet. Open Spare Parts, tap View or Ask on WhatsApp on a part, then come back here.</p>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Time</th><th>Action</th><th>Type</th><th>Item</th></tr></thead>
              <tbody>
                {events.map((e, i) => (
                  <tr key={i}>
                    <td>{new Date(e.ts).toLocaleString('en-IN')}</td>
                    <td>{e.action}</td>
                    <td>{e.type}</td>
                    <td>{e.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="btn btn-ghost" onClick={clear}>Clear demo events</button>
        </>
      )}
    </main>
  )
}

export default function App() {
  const route = useHashRoute()
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark')
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('msi-theme', next) } catch (e) { /* ignore */ }
  }

  return (
    <>
      <Header route={route} theme={theme} toggleTheme={toggleTheme} />
      {route === 'services' ? <Services />
        : route === 'spare-parts' ? <SpareParts />
        : route === 'second-hand-cars' ? <Cars />
        : route === 'contact' ? <Contact />
        : route === 'job-order' ? <JobOrder />
        : route === 'owner' ? <OwnerDemo />
        : <Home />}
      <footer className="footer">
        <p><strong>MOTOSPORTINDIA</strong> · Wadghar, Panvel-410206, Dist. Raigad, Maharashtra · {PHONE_DISPLAY}</p>
        <p className="muted">Demo redesign. Sample listings, prices confirmed by the owner on WhatsApp. <a href="#/owner">Owner view (demo)</a></p>
      </footer>
      <div className="sticky-bar">
        <a href={PHONE_TEL}>Call</a>
        <a href={waLink('Hi MOTOSPORTINDIA, I have an enquiry.')} target="_blank" rel="noreferrer">WhatsApp</a>
        <a href="#/spare-parts">Parts</a>
      </div>
    </>
  )
}
