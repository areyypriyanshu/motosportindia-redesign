import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normaliseMobile, isValidMobile, calcTotals, jobOrderNumber, approvalMessage, validateJobOrder } from './jobOrder.js'

test('mobile normalisation accepts +91, spaces, 0 prefix', () => {
  assert.equal(normaliseMobile('+91 98202 89008'), '9820289008')
  assert.equal(normaliseMobile('09820289008'), '9820289008')
  assert.equal(normaliseMobile('98202-89008'), '9820289008')
  assert.equal(isValidMobile('9820289008'), true)
  assert.equal(isValidMobile('12345'), false)
  assert.equal(isValidMobile('5820289008'), false) // Indian mobiles start 6-9
  assert.equal(isValidMobile(''), false)
})

test('totals: subtotal, discount, GST', () => {
  const items = [
    { qty: 1, rate: 4500 },
    { qty: 2, rate: 750 },
  ]
  assert.deepEqual(calcTotals(items, 0, 0), { subtotal: 6000, discount: 0, gstAmount: 0, grandTotal: 6000 })
  assert.deepEqual(calcTotals(items, 500, 18), { subtotal: 6000, discount: 500, gstAmount: 990, grandTotal: 6490 })
})

test('totals: zero qty/rate, discount capped at subtotal, negatives clamped', () => {
  assert.equal(calcTotals([{ qty: 0, rate: 100 }, { qty: 1, rate: 0 }], 0, 18).grandTotal, 0)
  assert.equal(calcTotals([{ qty: 1, rate: 100 }], 9999, 0).grandTotal, 0)
  assert.equal(calcTotals([{ qty: -2, rate: -50 }], -10, -5).grandTotal, 0)
  assert.equal(calcTotals([], 0, 18).grandTotal, 0)
})

test('job order number format', () => {
  assert.match(jobOrderNumber(new Date(2026, 11, 16), () => 0.1234), /^MSI-20261216-\d{4}$/)
})

test('approval message names customer, vehicle, number, total', () => {
  const msg = approvalMessage(
    { customerName: 'Ramesh Patil', vehicleModel: 'Maruti Swift VDi', regNo: 'MH46AB1234', number: 'MSI-20261216-1234' },
    6490,
  )
  assert.match(msg, /Ramesh Patil/)
  assert.match(msg, /Maruti Swift VDi/)
  assert.match(msg, /MSI-20261216-1234/)
  assert.match(msg, /6,490/)
  assert.match(msg, /APPROVED/)
})

test('validation catches missing name, bad mobile, no items', () => {
  const errors = validateJobOrder({ customerName: '', mobile: '123', items: [] })
  assert.equal(errors.length, 3)
  assert.deepEqual(
    validateJobOrder({ customerName: 'A', mobile: '9820289008', items: [{ description: 'Oil change', qty: 1, rate: 500 }] }),
    [],
  )
})

import { conditionSummary } from './jobOrder.js'

test('condition summary lists only non-OK panels with notes', () => {
  const condition = { panels: {
    'Front bumper': { mark: 'Dent', note: 'left corner' },
    'Bonnet': { mark: 'OK', note: '' },
    'Doors (R)': { mark: 'Scratch', note: '' },
  } }
  assert.equal(conditionSummary(condition), 'Front bumper: Dent (left corner); Doors (R): Scratch')
  assert.match(conditionSummary({ panels: {} }), /No existing/)
  assert.match(conditionSummary(undefined), /No existing/)
})
