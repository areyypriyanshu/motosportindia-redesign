// Pure job-order logic, tested in jobOrder.test.js (node --test).

export function normaliseMobile(raw) {
  let digits = String(raw || '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1)
  return digits
}

export function isValidMobile(raw) {
  return /^[6-9]\d{9}$/.test(normaliseMobile(raw))
}

const money = (n) => Math.round(n * 100) / 100
const clamp0 = (n) => Math.max(0, Number(n) || 0)

export function calcTotals(items, discount, gstPct) {
  const subtotal = money((items || []).reduce((sum, i) => sum + clamp0(i.qty) * clamp0(i.rate), 0))
  const disc = money(Math.min(clamp0(discount), subtotal))
  const gstAmount = money(((subtotal - disc) * clamp0(gstPct)) / 100)
  return { subtotal, discount: disc, gstAmount, grandTotal: money(subtotal - disc + gstAmount) }
}

export function formatINR(n) {
  return 'Rs. ' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })
}

export function jobOrderNumber(date = new Date(), rand = Math.random) {
  const ymd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  return `MSI-${ymd}-${String(Math.floor(rand() * 10000)).padStart(4, '0')}`
}

export function approvalMessage(jo, grandTotal) {
  const vehicle = [jo.vehicleModel, jo.regNo && `(${jo.regNo})`].filter(Boolean).join(' ')
  return [
    `Hi ${jo.customerName}, this is MOTOSPORTINDIA, Panvel.`,
    `Your job order ${jo.number} for ${vehicle} is ready. Estimated total: ${formatINR(grandTotal)}.`,
    'The detailed job order PDF is attached with this message, including the vehicle condition (existing dents/scratches) recorded at intake.',
    'Please reply APPROVED to start the work, or call us on 9820289008 if you have any questions. Work will start only after your approval.',
  ].join('\n')
}

export function validateJobOrder(jo) {
  const errors = []
  if (!String(jo.customerName || '').trim()) errors.push('Customer name is required.')
  if (!isValidMobile(jo.mobile)) errors.push('Enter a valid 10-digit customer mobile number.')
  const items = (jo.items || []).filter((i) => String(i.description || '').trim())
  if (items.length === 0) errors.push('Add at least one job item.')
  return errors
}

export const CONDITION_PANELS = ['Front bumper', 'Bonnet', 'Roof', 'Doors (L)', 'Doors (R)', 'Fenders', 'Rear bumper', 'Boot', 'Windshield / glass', 'Tyres', 'Lights']
export const CONDITION_MARKS = ['OK', 'Dent', 'Scratch', 'Damage']

// One-line summary of non-OK panels, e.g. "Front bumper: Dent (left corner); Doors (R): Scratch"
export function conditionSummary(condition) {
  const panels = (condition && condition.panels) || {}
  const noted = CONDITION_PANELS
    .filter((p) => panels[p] && panels[p].mark && panels[p].mark !== 'OK')
    .map((p) => `${p}: ${panels[p].mark}${panels[p].note ? ` (${panels[p].note})` : ''}`)
  return noted.length ? noted.join('; ') : 'No existing dents, scratches or damage noted at intake.'
}
