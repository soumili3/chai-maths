import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateBill, formatINR, splitInteger, suggestSettlements, toPaise } from './bill-calculations.mjs'

test('rupee input becomes exact integer paise', () => {
  assert.equal(toPaise('1'), 100)
  assert.equal(toPaise('1.5'), 150)
  assert.equal(toPaise('1.05'), 105)
  assert.equal(formatINR(105), '₹1.05')
  assert.throws(() => toPaise('-1'))
  assert.throws(() => toPaise('2.999'))
})

test('equal allocation conserves paise and deterministically allocates remainders', () => {
  assert.deepEqual(splitInteger(6000, [1, 1, 1]), [2000, 2000, 2000])
  assert.deepEqual(splitInteger(10000, [1, 1, 1]), [3334, 3333, 3333])
  assert.equal(splitInteger(10001, [1, 1, 1]).reduce((a, b) => a + b), 10001)
})

test('bill total exactly equals participant totals with proportional extras', () => {
  const result = calculateBill({ participants: [{ name: 'A' }, { name: 'B' }, { name: 'C' }], items: [{ name: 'Pizza', unitPricePaise: 20000, quantity: 1, participantIndexes: [0, 1, 2] }], taxPaise: 1501, discountPaise: 200, chargePaise: 99 })
  assert.deepEqual(result.people.map((person) => person.subtotalPaise), [6667, 6667, 6666])
  assert.equal(result.people.reduce((sum, person) => sum + person.amountOwedPaise, 0), result.grandTotalPaise)
  assert.equal(result.grandTotalPaise, 21400)
})

test('partial participants do not charge the rest of the group', () => {
  const result = calculateBill({ participants: [{ name: 'A' }, { name: 'B' }, { name: 'C' }], items: [{ name: 'Chai', unitPricePaise: 6000, quantity: 1, participantIndexes: [0, 2] }] })
  assert.deepEqual(result.people.map((person) => person.amountOwedPaise), [3000, 0, 3000])
})

test('invalid participants, unassigned items, and overlarge discounts are rejected', () => {
  assert.throws(() => calculateBill({ participants: [], items: [] }))
  assert.throws(() => calculateBill({ participants: [{ name: 'A' }], items: [{ name: 'x', unitPricePaise: 100, quantity: 1, participantIndexes: [] }] }))
  assert.throws(() => calculateBill({ participants: [{ name: 'A' }], items: [{ name: 'x', unitPricePaise: 100, quantity: 1, participantIndexes: [0] }], discountPaise: 101 }))
  assert.throws(() => calculateBill({ participants: [{ name: 'A' }], items: [], taxPaise: -1 }))
})

test('settlement suggestions net balances without exceeding recorded obligations', () => {
  const people = [{ name: 'A', amountOwedPaise: 10000, paidPaise: 0 }, { name: 'B', amountOwedPaise: 5000, paidPaise: 0 }, { name: 'C', amountOwedPaise: 0, paidPaise: 15000 }]
  const settlements = suggestSettlements(people)
  assert.deepEqual(settlements, [{ from: 0, to: 2, amountPaise: 10000 }, { from: 1, to: 2, amountPaise: 5000 }])
  assert.ok(settlements.every(({ from, amountPaise }) => amountPaise <= people[from].amountOwedPaise))
})
