import { useEffect, useMemo, useState } from 'react'
import JobOrder from './JobOrder.jsx'
import { calcTotals, formatINR, normaliseMobile, conditionSummary } from './jobOrder.js'
import { SERVICES, PARTS, CARS, GALLERY, PHONE_DISPLAY, PHONE_TEL, waLink } from './data.js'

const PAGES = [
  { route: '', label: 'Home' },
  { route: 'services', label: 'Services' },
  { route: 'spare-parts', label: 'Spare Parts' },
  { route: 'second-hand-cars', label: 'Second-hand Cars' },
  { route: 'contact', label: 'Contact' },
  { route: 'login', label: 'Login' },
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

// Listing views and WhatsApp enquiry clicks, shown in the admin enquiries view.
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
        <h2>How it works</h2>
        <div className="grid">
          <article className="card pad"><h3>1. Find your part or service</h3><p>Browse spare parts, second-hand cars and workshop services. Search by part name or car model like Swift, Baleno, Creta or Nexon.</p><a className="btn btn-ghost" href="#/spare-parts">Browse parts</a></article>
          <article className="card pad"><h3>2. Ask on WhatsApp</h3><p>One tap opens WhatsApp with the message ready. The owner confirms availability and price directly, no waiting, no confusion.</p><a className="btn btn-wa" href={waLink('Hi MOTOSPORTINDIA, I have an enquiry.')} target="_blank" rel="noreferrer">Chat now</a></article>
          <article className="card pad"><h3>3. Get your car report</h3><p>For workshop jobs, you receive a clear report on WhatsApp with vehicle condition, estimate and approval option before work starts.</p><a className="btn btn-ghost" href="#/login">Customer login</a></article>
        </div>
        <p className="muted" style={{ marginTop: '1rem' }}>Serving Panvel, Navi Mumbai, Mumbai and customers across Maharashtra. Spare parts enquiries welcome from anywhere in India.</p>
      </section>

      <section className="section">
        <h2>Modified cars</h2>
        <p className="muted">A look at modification and styling work.</p>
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
      {viewed && <p className="viewed-note">Tap WhatsApp and the owner gets your message with this part's name.</p>}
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
      <p className="kicker">Available at the workshop</p>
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
          <p>No part matches. Ask the owner, stock changes daily.</p>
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
      {viewed && <p className="viewed-note">Tap WhatsApp and the owner gets your message with this car's name.</p>}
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
      <p className="kicker">Available at the workshop</p>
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
          <p>No car matches. Tell the owner what you are looking for.</p>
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

// Role-based access: admin (owner) and customer.
function getSession() {
  try { return JSON.parse(localStorage.getItem('msi-session') || 'null') } catch (e) { return null }
}
function loadReports() {
  try { return JSON.parse(localStorage.getItem('msi-job-orders') || '[]') } catch (e) { return [] }
}

function Login() {
  const [tab, setTab] = useState('admin')
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [mobile, setMobile] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const session = getSession()

  const loginAdmin = () => {
    if (user.trim() === 'admin' && pass === 'msi@2026') {
      localStorage.setItem('msi-session', JSON.stringify({ role: 'admin', name: 'Owner (Admin)' }))
      location.hash = '#/admin'
    } else setError('Wrong admin username or password.')
  }
  const loginCustomer = () => {
    if (!/^[6-9]\d{9}$/.test(normaliseMobile(mobile))) { setError('Enter a valid 10-digit mobile number.'); return }
    if (otp !== '1234') { setError('Wrong OTP, please try again.'); return }
    localStorage.setItem('msi-session', JSON.stringify({ role: 'customer', mobile: normaliseMobile(mobile) }))
    location.hash = '#/customer'
  }
  const logout = () => { localStorage.removeItem('msi-session'); location.reload() }

  return (
    <main className="section page">
      <p className="kicker">MOTOSPORTINDIA</p>
      <h1>Login</h1>
      {session && (
        <div className="notice">
          Logged in as <strong>{session.role === 'admin' ? 'Owner (Admin)' : `Customer ${session.mobile}`}</strong>.{' '}
          <a href={session.role === 'admin' ? '#/admin' : '#/customer'}>Open dashboard</a>{' '}
          <button type="button" className="btn btn-ghost" onClick={logout}>Logout</button>
        </div>
      )}
      <div className="chips" style={{ margin: '1rem 0' }}>
        <button type="button" className={tab === 'admin' ? 'chip active' : 'chip'} onClick={() => setTab('admin')}>Owner / Admin</button>
        <button type="button" className={tab === 'customer' ? 'chip active' : 'chip'} onClick={() => setTab('customer')}>Customer</button>
      </div>
      {tab === 'admin' ? (
        <div className="jo-grid">
          <label className="jo-field"><span>Admin username</span>
            <input value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" /></label>
          <label className="jo-field"><span>Password</span>
            <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" /></label>
        </div>
      ) : (
        <div className="jo-grid">
          <label className="jo-field"><span>Your mobile number (WhatsApp)</span>
            <input value={mobile} onChange={(e) => setMobile(e.target.value)} inputMode="tel" placeholder="10-digit mobile" /></label>
          <label className="jo-field"><span>OTP</span>
            <input value={otp} onChange={(e) => setOtp(e.target.value)} inputMode="numeric" placeholder="Enter OTP" /></label>
        </div>
      )}
      {error && <p className="viewed-note">{error}</p>}
      <div className="jo-actions">
        <button type="button" className="btn btn-accent" onClick={tab === 'admin' ? loginAdmin : loginCustomer}>
          Login as {tab === 'admin' ? 'Admin' : 'Customer'}
        </button>
      </div>
      <p className="muted">Customers: login with the same mobile number given to the workshop to see your car report. Admin access is for the workshop owner only.</p>
    </main>
  )
}

function AdminDashboard() {
  const session = getSession()
  const reports = loadReports()
  const events = (() => { try { return JSON.parse(localStorage.getItem('msi-track') || '[]') } catch (e) { return [] } })()
  if (!session || session.role !== 'admin') {
    return <main className="section page"><h1>Admin login required</h1><p className="lead">This page is for the owner only.</p><a className="btn btn-accent" href="#/login">Go to login</a></main>
  }
  const byStatus = (s) => reports.filter((r) => r.status === s).length
  return (
    <main className="section page">
      <p className="kicker">Owner / Admin</p>
      <h1>Admin dashboard</h1>
      <p className="lead">Create car reports, send them to customers on WhatsApp, and track approvals.</p>
      <div className="grid">
        <article className="card pad"><h3>{reports.length}</h3><p>Total reports</p></article>
        <article className="card pad"><h3>{byStatus('Sent for approval')}</h3><p>Waiting customer approval</p></article>
        <article className="card pad"><h3>{byStatus('Approved')}</h3><p>Approved, work can start</p></article>
        <article className="card pad"><h3>{events.length}</h3><p>Listing views / WhatsApp clicks</p></article>
      </div>
      <div className="jo-actions">
        <a className="btn btn-accent" href="#/job-order">+ New car report / job order</a>
        <a className="btn btn-ghost" href="#/owner">Enquiries and views</a>
        <a className="btn btn-ghost" href="#/spare-parts">Spare parts</a>
        <a className="btn btn-ghost" href="#/second-hand-cars">Second-hand cars</a>
      </div>
      <h2 className="jo-h">Reports</h2>
      {reports.length === 0 ? <p className="muted">No reports yet. Create the first car report, save or send it, and it will appear here and in the customer's login.</p> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Number</th><th>Customer</th><th>Mobile</th><th>Vehicle</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>{reports.map((r) => (
            <tr key={r.number}><td>{r.number}</td><td>{r.customerName}</td><td>{normaliseMobile(r.mobile)}</td>
              <td>{r.vehicleModel} {r.regNo ? `(${r.regNo})` : ''}</td>
              <td>{formatINR(calcTotals(r.items, r.discount, r.gstPct).grandTotal)}</td><td>{r.status}</td></tr>
          ))}</tbody>
        </table></div>
      )}
    </main>
  )
}

function CustomerDashboard() {
  const session = getSession()
  const [reports, setReports] = useState(loadReports)
  if (!session || session.role !== 'customer') {
    return <main className="section page"><h1>Customer login required</h1><p className="lead">Login with your mobile number to see your car report.</p><a className="btn btn-accent" href="#/login">Go to login</a></main>
  }
  const mine = reports.filter((r) => normaliseMobile(r.mobile) === session.mobile)
  const decide = (number, status) => {
    const next = reports.map((r) => (r.number === number ? { ...r, status } : r))
    setReports(next)
    try { localStorage.setItem('msi-job-orders', JSON.stringify(next)) } catch (e) { /* ignore */ }
  }
  return (
    <main className="section page">
      <p className="kicker">Customer</p>
      <h1>My car reports</h1>
      <p className="lead">Reports for mobile {session.mobile}. Check the estimate and vehicle condition, then approve to start work.</p>
      {mine.length === 0 ? (
        <p className="muted">No report found for this number yet. If the workshop sent you a report, login with the same mobile number given to the workshop.</p>
      ) : mine.map((r) => {
        const totals = calcTotals(r.items, r.discount, r.gstPct)
        return (
          <article className="card pad" key={r.number} style={{ marginBottom: '1rem' }}>
            <h3>{r.vehicleModel || 'Your car'} {r.regNo ? `(${r.regNo})` : ''}</h3>
            <p>Report {r.number} · Status: <strong>{r.status}</strong>{r.delivery ? ` · Expected delivery: ${String(r.delivery).replace('T', ' ')}` : ''}</p>
            {r.complaints && <p className="muted">{r.complaints}</p>}
            <div className="table-wrap"><table>
              <thead><tr><th>Work / part</th><th>Type</th><th>Qty</th><th>Amount</th></tr></thead>
              <tbody>{(r.items || []).filter((i) => String(i.description || '').trim()).map((i, idx) => (
                <tr key={idx}><td>{i.description}</td><td>{i.type}</td><td>{i.qty}</td><td>{formatINR((Number(i.qty) || 0) * (Number(i.rate) || 0))}</td></tr>
              ))}</tbody>
            </table></div>
            <p className="jo-grand">Estimated total: {formatINR(totals.grandTotal)}</p>
            <p className="muted">Vehicle condition at intake: {conditionSummary(r.condition)}</p>
            {r.status === 'Sent for approval' && (
              <div className="jo-actions">
                <button type="button" className="btn btn-wa" onClick={() => decide(r.number, 'Approved')}>Approve work</button>
                <button type="button" className="btn btn-ghost" onClick={() => decide(r.number, 'Rejected')}>Reject</button>
                <a className="btn btn-ghost" href={waLink(`Hi MOTOSPORTINDIA, I have a question about my job order ${r.number}.`)} target="_blank" rel="noreferrer">Ask on WhatsApp</a>
              </div>
            )}
            {r.status === 'Approved' && <p className="viewed-note">Approved. Work will start, the workshop will update you on WhatsApp.</p>}
          </article>
        )
      })}
    </main>
  )
}

function OwnerView() {
  const [events, setEvents] = useState(() => {
    try { return JSON.parse(localStorage.getItem('msi-track') || '[]') } catch (e) { return [] }
  })
  const clear = () => { localStorage.removeItem('msi-track'); setEvents([]) }
  return (
    <main className="section page">
      <p className="kicker">Admin</p>
      <h1>Owner view</h1>
      <p className="lead">Every listing view and WhatsApp click is logged with time and item, so the owner can see what customers are interested in.</p>
      {events.length === 0 ? (
        <p className="muted">No enquiries yet. Listing views and WhatsApp clicks will appear here.</p>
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
          <button className="btn btn-ghost" onClick={clear}>Clear events</button>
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
        : route === 'login' ? <Login />
        : route === 'admin' ? <AdminDashboard />
        : route === 'customer' ? <CustomerDashboard />
        : route === 'job-order' ? ((getSession() || {}).role === 'admin' ? <JobOrder /> : <main className="section page"><h1>Admin login required</h1><p className="lead">Car reports are created from the owner/admin login.</p><a className="btn btn-accent" href="#/login">Go to login</a></main>)
        : route === 'owner' ? <OwnerView />
        : <Home />}
      <footer className="footer">
        <p><strong>MOTOSPORTINDIA</strong> · Wadghar, Panvel-410206, Dist. Raigad, Maharashtra · {PHONE_DISPLAY}</p>
        <p className="muted">Spare parts, second-hand cars and workshop services in Panvel, Maharashtra. Prices confirmed by the owner on WhatsApp.</p>
      </footer>
      <div className="sticky-bar">
        <a href={PHONE_TEL}>Call</a>
        <a href={waLink('Hi MOTOSPORTINDIA, I have an enquiry.')} target="_blank" rel="noreferrer">WhatsApp</a>
        <a href="#/spare-parts">Parts</a>
      </div>
    </>
  )
}
