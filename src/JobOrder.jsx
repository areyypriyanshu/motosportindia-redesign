import { useMemo, useState } from 'react'
import { calcTotals, formatINR, jobOrderNumber, approvalMessage, validateJobOrder, normaliseMobile, CONDITION_PANELS, CONDITION_MARKS, conditionSummary } from './jobOrder.js'

// Internal workshop tool (demo). Real version: worker login, job orders in
// MongoDB, WhatsApp Business API sends the PDF and records approval.
// shortcut: drafts live in this browser's localStorage only, upgrade with backend.

const STORE = 'msi-job-orders'

function sampleOrder() {
  return {
    number: jobOrderNumber(),
    status: 'Draft',
    customerName: 'Ramesh Patil (sample)',
    mobile: '9820289008',
    vehicleModel: 'Maruti Swift VDi',
    regNo: 'MH46AB1234',
    odometer: '86450',
    complaints: 'Brake noise from front left, AC cooling low, general service due.',
    delivery: '',
    preparedBy: '',
    condition: {
      panels: {
        'Front bumper': { mark: 'Dent', note: 'left corner' },
        'Doors (R)': { mark: 'Scratch', note: 'rear door' },
        'Rear bumper': { mark: 'Scratch', note: 'centre' },
      },
      notes: 'Existing dents/scratches as marked above, photos taken at intake.',
      fuel: '1/2',
      accessories: { 'Spare wheel': true, 'Jack': true, 'Toolkit': false, 'Documents': true },
      accessoriesOther: '',
      warningLights: 'None',
    },
    discount: 0,
    gstPct: 0,
    items: [
      { type: 'Part', description: 'Front brake pads (set)', qty: 1, rate: 1850 },
      { type: 'Labour', description: 'Brake service and disc cleaning', qty: 1, rate: 800 },
      { type: 'Service', description: 'AC gas refill and cooling check', qty: 1, rate: 1500 },
      { type: 'Service', description: 'General service: engine oil, oil filter, checkup', qty: 1, rate: 3200 },
    ],
  }
}

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(STORE) || '[]') } catch (e) { return [] }
}

async function buildPdf(jo, totals) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const W = 210, L = 15, R = W - 15
  let y = 16
  const line = (text, size = 10, bold = false, x = L) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size)
    doc.text(String(text), x, y); y += size * 0.52
  }
  const wrap = (text, size = 10) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(size)
    doc.splitTextToSize(String(text), R - L).forEach((t) => { doc.text(t, L, y); y += size * 0.52 })
  }
  const rule = () => { doc.setDrawColor(200); doc.line(L, y, R, y); y += 5 }

  doc.setFillColor(20, 20, 20); doc.rect(0, 0, W, 30, 'F')
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(20)
  doc.text('MOTOSPORTINDIA', L, 14)
  doc.setFontSize(10); doc.setFont('helvetica', 'normal')
  doc.text('Wadghar, Panvel-410206, Dist. Raigad, Maharashtra  |  Phone / WhatsApp: 9820289008', L, 22)
  doc.setTextColor(0); y = 40
  line('JOB ORDER / ESTIMATE', 15, true)
  line(`Job order no: ${jo.number}    Date: ${new Date().toLocaleDateString('en-IN')}${jo.delivery ? `    Expected delivery: ${jo.delivery.replace('T', ' ')}` : ''}`)
  rule()
  line('Customer', 11, true)
  line(`${jo.customerName}  |  Mobile: ${normaliseMobile(jo.mobile)}`)
  line(`Vehicle: ${jo.vehicleModel || '-'}  |  Reg. no: ${jo.regNo || '-'}  |  Odometer: ${jo.odometer ? jo.odometer + ' km' : '-'}`)
  if (jo.complaints) { y += 2; line('Customer complaints / notes', 11, true); wrap(jo.complaints) }
  y += 3; rule()

  const cols = [L, L + 78, L + 108, L + 128, R]
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10)
  doc.text('Work / part', cols[0], y); doc.text('Type', cols[1], y)
  doc.text('Qty', cols[2], y); doc.text('Rate', cols[3], y)
  doc.text('Amount', cols[4], y, { align: 'right' }); y += 3; rule()
  jo.items.filter((i) => i.description.trim()).forEach((i) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10)
    const desc = doc.splitTextToSize(i.description, 74)
    doc.text(desc, cols[0], y)
    doc.text(i.type, cols[1], y); doc.text(String(i.qty), cols[2], y)
    doc.text(formatINR(i.rate), cols[3], y)
    doc.text(formatINR((Number(i.qty) || 0) * (Number(i.rate) || 0)), cols[4], y, { align: 'right' })
    y += Math.max(desc.length, 1) * 5.2 + 1.5
    if (y > 255) { doc.addPage(); y = 18 }
  })
  rule()
  const totalRow = (label, value, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(bold ? 12 : 10)
    doc.text(label, cols[3] - 18, y); doc.text(value, R, y, { align: 'right' }); y += 6
  }
  totalRow('Subtotal', formatINR(totals.subtotal))
  if (totals.discount > 0) totalRow('Discount', '- ' + formatINR(totals.discount))
  if (Number(jo.gstPct) > 0) totalRow(`GST (${jo.gstPct}%)`, formatINR(totals.gstAmount))
  totalRow('Estimated total', formatINR(totals.grandTotal), true)
  y += 4; rule()
  line('Vehicle condition at intake', 11, true)
  wrap(conditionSummary(jo.condition))
  const cond = jo.condition || {}
  if (cond.notes) wrap(cond.notes)
  const acc = Object.entries(cond.accessories || {}).filter(([, v]) => v).map(([k]) => k)
  if (cond.accessoriesOther) acc.push(cond.accessoriesOther)
  wrap(`Fuel level: ${cond.fuel || '-'}  |  Items in car: ${acc.length ? acc.join(', ') : 'none recorded'}  |  Dashboard warning lights: ${cond.warningLights || 'None'}`)
  wrap('Existing dents/scratches above were present before work started.')
  y += 3; rule()
  line('Terms', 11, true)
  wrap('1. This is an estimate. Work starts only after your approval on WhatsApp or signature below.')
  wrap('2. Estimate is valid for 7 days. If extra work is found during the job, we will inform you and take approval again before doing it, so the final bill can differ from this estimate.')
  wrap('3. Please collect the vehicle on the expected delivery date. Old parts will be returned on request at delivery.')
  y += 10
  doc.text('Customer approval (sign)', L, y); doc.text('For MOTOSPORTINDIA', R, y, { align: 'right' })
  y += 4
  doc.line(L, y, L + 55, y); doc.line(R - 55, y, R, y)
  if (jo.preparedBy) { y += 6; doc.setFontSize(9); doc.text(`Prepared by: ${jo.preparedBy}`, R, y, { align: 'right' }) }
  return doc
}

async function downloadPdf(jo, totals) {
  const doc = await buildPdf(jo, totals)
  doc.save(`JobOrder-${jo.number}.pdf`)
}

export default function JobOrder() {
  const [jo, setJo] = useState(sampleOrder)
  const [saved, setSaved] = useState(loadSaved)
  const [errors, setErrors] = useState([])
  const [notice, setNotice] = useState('')
  // OpenWA test integration (local only). shortcut: API key typed here and kept
  // in this browser's localStorage; production must move this call to the
  // Express backend so the key never reaches a browser.
  const [wa, setWa] = useState(() => {
    try { return { baseUrl: 'http://localhost:2785', sessionId: '', apiKey: '', ...JSON.parse(localStorage.getItem('msi-openwa-test') || '{}') } }
    catch (e) { return { baseUrl: 'http://localhost:2785', sessionId: '', apiKey: '' } }
  })
  const [waBusy, setWaBusy] = useState(false)
  const setWaField = (k, v) => setWa((w) => {
    const next = { ...w, [k]: v }
    try { localStorage.setItem('msi-openwa-test', JSON.stringify(next)) } catch (e) { /* ignore */ }
    return next
  })
  const totals = useMemo(() => calcTotals(jo.items, jo.discount, jo.gstPct), [jo])
  const set = (k, v) => setJo((j) => ({ ...j, [k]: v }))
  const setItem = (idx, k, v) => setJo((j) => ({ ...j, items: j.items.map((it, i) => (i === idx ? { ...it, [k]: v } : it)) }))

  const persist = (order) => {
    const list = [order, ...saved.filter((s) => s.number !== order.number)].slice(0, 50)
    setSaved(list)
    try { localStorage.setItem(STORE, JSON.stringify(list)) } catch (e) { /* ignore */ }
  }
  const check = () => {
    const errs = validateJobOrder(jo)
    setErrors(errs)
    return errs.length === 0
  }
  const saveDraft = () => { persist({ ...jo, status: jo.status === 'Draft' ? 'Draft' : jo.status }); setNotice(`Saved ${jo.number} on this device.`) }
  const downloadOnly = async () => { if (check()) { await downloadPdf(jo, totals); setNotice('PDF downloaded.') } }
  const sendWhatsApp = async () => {
    if (!check()) return
    await downloadPdf(jo, totals)
    const sent = { ...jo, status: 'Sent for approval' }
    setJo(sent); persist(sent)
    const msg = approvalMessage(jo, totals.grandTotal)
    window.open(`https://wa.me/91${normaliseMobile(jo.mobile)}?text=${encodeURIComponent(msg)}`, '_blank', 'noreferrer')
    setNotice('PDF downloaded and WhatsApp opened. Attach the PDF in that chat and press send.')
  }
  const sendViaOpenWa = async () => {
    if (!check()) return
    if (!wa.sessionId.trim() || !wa.apiKey.trim()) {
      setNotice('Fill the OpenWA session ID and API key in the test panel below first.')
      return
    }
    setWaBusy(true)
    try {
      const doc = await buildPdf(jo, totals)
      const base64 = doc.output('datauristring').split(',')[1]
      const res = await fetch(`${wa.baseUrl.replace(/\/$/, '')}/api/sessions/${encodeURIComponent(wa.sessionId.trim())}/messages/send-document`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': wa.apiKey.trim(),
          'Idempotency-Key': (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
        },
        body: JSON.stringify({
          chatId: `91${normaliseMobile(jo.mobile)}@c.us`,
          base64,
          mimetype: 'application/pdf',
          filename: `JobOrder-${jo.number}.pdf`,
          caption: approvalMessage(jo, totals.grandTotal).slice(0, 1024),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || data.error || `OpenWA returned ${res.status}`)
      const sent = { ...jo, status: 'Sent for approval' }
      setJo(sent); persist(sent)
      setNotice(`PDF sent via OpenWA to ${normaliseMobile(jo.mobile)}. Message ID: ${data.messageId || 'accepted'}. Ask the customer to reply APPROVED.`)
    } catch (e) {
      setNotice(`OpenWA send failed: ${e.message}. Check Docker is running, session is Connected, and you are on the local site (http://localhost:5173), not the public https demo.`)
    } finally {
      setWaBusy(false)
    }
  }
  const copyMessage = async () => {
    if (!check()) return
    try { await navigator.clipboard.writeText(approvalMessage(jo, totals.grandTotal)); setNotice('Approval message copied.') }
    catch (e) { setNotice('Copy failed in this browser.') }
  }
  const markStatus = (order, status) => {
    const updated = { ...order, status }
    persist(updated)
    if (jo.number === order.number) setJo(updated)
  }

  const field = (label, key, props = {}) => (
    <label className="jo-field"><span>{label}</span>
      <input value={jo[key]} onChange={(e) => set(key, e.target.value)} {...props} />
    </label>
  )

  return (
    <main className="section page jo-page">
      <p className="kicker">Internal · Demo</p>
      <h1>Job Order</h1>
      <p className="lead">Prepare the estimate, send it to the customer on WhatsApp as a PDF, and start work only after they approve. In the real version this page sits behind a worker login.</p>
      <p className="muted">Job order no: <strong>{jo.number}</strong> · Status: <strong>{jo.status}</strong> · Sample details are filled in, edit them.</p>

      <h2 className="jo-h">Customer and vehicle</h2>
      <div className="jo-grid">
        {field('Customer name *', 'customerName', { autoComplete: 'name' })}
        {field('Customer mobile (WhatsApp) *', 'mobile', { inputMode: 'tel', autoComplete: 'tel' })}
        {field('Vehicle model', 'vehicleModel', { placeholder: 'Maruti Swift VDi' })}
        {field('Registration number', 'regNo', { placeholder: 'MH46AB1234' })}
        {field('Odometer (km)', 'odometer', { inputMode: 'numeric' })}
        {field('Expected delivery', 'delivery', { type: 'datetime-local' })}
        {field('Prepared by (worker name)', 'preparedBy')}
      </div>
      <label className="jo-field jo-wide"><span>Customer complaints / notes</span>
        <textarea rows="3" value={jo.complaints} onChange={(e) => set('complaints', e.target.value)} />
      </label>


      <h2 className="jo-h">Vehicle condition at intake</h2>
      <p className="muted">Mark existing dents and scratches now, this protects the workshop from pre-existing damage disputes. It goes into the PDF the customer approves.</p>
      <div className="jo-condition">
        {CONDITION_PANELS.map((panel) => {
          const entry = (jo.condition.panels && jo.condition.panels[panel]) || { mark: 'OK', note: '' }
          const setPanel = (patch) => setJo((j) => ({
            ...j,
            condition: { ...j.condition, panels: { ...j.condition.panels, [panel]: { ...entry, ...patch } } },
          }))
          return (
            <div className="jo-panel" key={panel}>
              <span className="jo-panel-name">{panel}</span>
              <div className="chips">
                {CONDITION_MARKS.map((mark) => (
                  <button type="button" key={mark}
                    className={entry.mark === mark ? 'chip active' : 'chip'}
                    onClick={() => setPanel({ mark })}>{mark}</button>
                ))}
              </div>
              {entry.mark !== 'OK' && (
                <input aria-label={`${panel} note`} placeholder="Short note, e.g. left corner"
                  value={entry.note} onChange={(e) => setPanel({ note: e.target.value })} />
              )}
            </div>
          )
        })}
      </div>
      <p className="viewed-note">{conditionSummary(jo.condition)}</p>
      <label className="jo-field jo-wide"><span>Overall condition notes</span>
        <textarea rows="2" value={jo.condition.notes}
          onChange={(e) => setJo((j) => ({ ...j, condition: { ...j.condition, notes: e.target.value } }))} />
      </label>
      <div className="jo-grid" style={{ marginTop: '1rem' }}>
        <div className="jo-field"><span>Fuel level</span>
          <div className="chips">
            {['E', '1/4', '1/2', '3/4', 'Full'].map((f) => (
              <button type="button" key={f} className={jo.condition.fuel === f ? 'chip active' : 'chip'}
                onClick={() => setJo((j) => ({ ...j, condition: { ...j.condition, fuel: f } }))}>{f}</button>
            ))}
          </div>
        </div>
        <div className="jo-field"><span>Items left in car</span>
          <div className="chips">
            {['Spare wheel', 'Jack', 'Toolkit', 'Documents'].map((a) => (
              <button type="button" key={a} className={jo.condition.accessories[a] ? 'chip active' : 'chip'}
                onClick={() => setJo((j) => ({ ...j, condition: { ...j.condition, accessories: { ...j.condition.accessories, [a]: !j.condition.accessories[a] } } }))}>{a}</button>
            ))}
          </div>
        </div>
        <label className="jo-field"><span>Other items in car</span>
          <input value={jo.condition.accessoriesOther}
            onChange={(e) => setJo((j) => ({ ...j, condition: { ...j.condition, accessoriesOther: e.target.value } }))} />
        </label>
        <label className="jo-field"><span>Dashboard warning lights</span>
          <input placeholder="None, or e.g. check engine on" value={jo.condition.warningLights}
            onChange={(e) => setJo((j) => ({ ...j, condition: { ...j.condition, warningLights: e.target.value } }))} />
        </label>
      </div>

      <h2 className="jo-h">Work and parts</h2>
      <div className="jo-items">
        {jo.items.map((item, idx) => (
          <div className="jo-item" key={idx}>
            <select aria-label="Item type" value={item.type} onChange={(e) => setItem(idx, 'type', e.target.value)}>
              <option>Part</option><option>Labour</option><option>Service</option>
            </select>
            <input aria-label="Description" placeholder="Description" value={item.description} onChange={(e) => setItem(idx, 'description', e.target.value)} />
            <input aria-label="Qty" type="number" min="0" value={item.qty} onChange={(e) => setItem(idx, 'qty', e.target.value)} />
            <input aria-label="Rate (Rs.)" type="number" min="0" placeholder="Rate Rs." value={item.rate} onChange={(e) => setItem(idx, 'rate', e.target.value)} />
            <span className="jo-amount">{formatINR((Number(item.qty) || 0) * (Number(item.rate) || 0))}</span>
            <button type="button" className="jo-remove" aria-label="Remove item"
              onClick={() => setJo((j) => ({ ...j, items: j.items.filter((_, i) => i !== idx) }))}>✕</button>
          </div>
        ))}
      </div>
      <button type="button" className="btn btn-ghost"
        onClick={() => setJo((j) => ({ ...j, items: [...j.items, { type: 'Part', description: '', qty: 1, rate: '' }] }))}>
        + Add item
      </button>

      <div className="jo-totals card pad">
        <label className="jo-field"><span>Discount (Rs.)</span>
          <input type="number" min="0" value={jo.discount} onChange={(e) => set('discount', e.target.value)} /></label>
        <label className="jo-field"><span>GST % (0 if not applicable)</span>
          <input type="number" min="0" value={jo.gstPct} onChange={(e) => set('gstPct', e.target.value)} /></label>
        <p>Subtotal: {formatINR(totals.subtotal)}{totals.discount > 0 && <> · Discount: -{formatINR(totals.discount)}</>}{totals.gstAmount > 0 && <> · GST: {formatINR(totals.gstAmount)}</>}</p>
        <p className="jo-grand">Estimated total: {formatINR(totals.grandTotal)}</p>
        <p className="muted">Estimate valid 7 days. Final bill can change only with customer approval for extra work.</p>
      </div>

      {errors.length > 0 && <div className="notice jo-errors">{errors.map((e) => <p key={e}>{e}</p>)}</div>}
      {notice && <p className="viewed-note">{notice}</p>}

      <div className="jo-actions">
        <button type="button" className="btn btn-wa jo-send" onClick={sendWhatsApp}>Send to customer on WhatsApp</button>
        <button type="button" className="btn btn-accent" onClick={downloadOnly}>Download PDF only</button>
        <button type="button" className="btn btn-ghost" onClick={copyMessage}>Copy approval message</button>
        <button type="button" className="btn btn-ghost" onClick={saveDraft}>Save draft</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setJo({ ...sampleOrder(), customerName: '', mobile: '', complaints: '', condition: { panels: {}, notes: '', fuel: '1/2', accessories: {}, accessoriesOther: '', warningLights: 'None' }, items: [{ type: 'Part', description: '', qty: 1, rate: '' }] }); setErrors([]); setNotice('') }}>New blank job order</button>
      </div>
      <h2 className="jo-h">Send PDF automatically via OpenWA (test)</h2>
      <p className="muted">Local test only: run this site on your own computer (<code>npm run dev</code>) with OpenWA running in Docker. The public https demo cannot call your localhost OpenWA. The API key stays in this browser only, never share it. Production version moves this to the backend with a dedicated spare number.</p>
      <div className="jo-grid">
        <label className="jo-field"><span>OpenWA address</span>
          <input value={wa.baseUrl} onChange={(e) => setWaField('baseUrl', e.target.value)} /></label>
        <label className="jo-field"><span>Session ID (from OpenWA dashboard)</span>
          <input value={wa.sessionId} onChange={(e) => setWaField('sessionId', e.target.value)} placeholder="ca441e31-..." /></label>
        <label className="jo-field"><span>OpenWA API key</span>
          <input type="password" value={wa.apiKey} onChange={(e) => setWaField('apiKey', e.target.value)} autoComplete="off" /></label>
      </div>
      <div className="jo-actions">
        <button type="button" className="btn btn-wa jo-send" onClick={sendViaOpenWa} disabled={waBusy}>
          {waBusy ? 'Sending PDF...' : 'Send PDF to customer via OpenWA'}
        </button>
      </div>
      <p className="muted jo-limit">Manual fallback: the WhatsApp button above downloads the PDF and opens a chat where you attach it yourself. Automatic approval tracking (customer replies APPROVED) needs the backend webhook phase.</p>

      <h2 className="jo-h">Saved job orders (this device)</h2>
      {saved.length === 0 ? <p className="muted">None saved yet. Save a draft or send one and it will appear here.</p> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Number</th><th>Customer</th><th>Vehicle</th><th>Total</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {saved.map((s) => (
              <tr key={s.number}>
                <td>{s.number}</td><td>{s.customerName}</td><td>{s.vehicleModel}</td>
                <td>{formatINR(calcTotals(s.items, s.discount, s.gstPct).grandTotal)}</td>
                <td>{s.status}</td>
                <td className="jo-row-actions">
                  <button type="button" onClick={() => setJo({ ...sampleOrder(), ...s, condition: { panels: {}, notes: '', fuel: '1/2', accessories: {}, accessoriesOther: '', warningLights: 'None', ...(s.condition || {}) } })}>Open</button>
                  {s.status === 'Sent for approval' && <>
                    <button type="button" onClick={() => markStatus(s, 'Approved')}>Mark approved</button>
                    <button type="button" onClick={() => markStatus(s, 'Rejected')}>Mark rejected</button>
                  </>}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </main>
  )
}
