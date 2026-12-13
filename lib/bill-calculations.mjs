export function toPaise(value) {
  const normalized = String(value ?? '').trim().replace(/,/g, '')
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) throw new Error('Enter a valid amount in rupees.')
  const [rupees, fraction = ''] = normalized.split('.')
  const paise = Number(rupees) * 100 + Number(fraction.padEnd(2, '0'))
  if (!Number.isSafeInteger(paise)) throw new Error('Amount is too large to calculate safely.')
  return paise
}

export function formatINR(paise) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(paise / 100)
}

export function splitInteger(total, weights) {
  if (!Number.isSafeInteger(total) || total < 0 || weights.length === 0 || weights.some((weight) => !Number.isFinite(weight) || weight < 0)) {
    throw new Error('Invalid amount or allocation weights.')
  }
  const sum = weights.reduce((acc, weight) => acc + weight, 0)
  if (sum <= 0) throw new Error('At least one participant must receive an allocation.')
  const exact = weights.map((weight) => (total * weight) / sum)
  const shares = exact.map(Math.floor)
  let remaining = total - shares.reduce((acc, value) => acc + value, 0)
  const priority = exact.map((value, index) => ({ index, fraction: value - shares[index] }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index)
  for (let index = 0; index < remaining; index += 1) shares[priority[index].index] += 1
  return shares
}

export function calculateBill({ participants, items, taxPaise = 0, discountPaise = 0, chargePaise = 0 }) {
  if (participants.length < 1 || participants.length > 30) throw new Error('A bill needs 1 to 30 participants.')
  if ([taxPaise, discountPaise, chargePaise].some((amount) => !Number.isSafeInteger(amount) || amount < 0)) throw new Error('Adjustments must be non-negative whole paise amounts.')
  const totals = participants.map(() => 0)
  const itemTotalPaise = items.reduce((sum, item) => {
    if (!Number.isSafeInteger(item.unitPricePaise) || item.unitPricePaise < 0 || !Number.isInteger(item.quantity) || item.quantity < 1) throw new Error('Each item needs a valid price and quantity.')
    const amount = item.unitPricePaise * item.quantity
    const assigned = [...new Set(item.participantIndexes)]
    if (!assigned.length || assigned.some((index) => !Number.isInteger(index) || index < 0 || index >= participants.length)) throw new Error('Assign every item to at least one participant.')
    const shares = splitInteger(amount, participants.map((_, index) => assigned.includes(index) ? 1 : 0))
    shares.forEach((share, index) => { totals[index] += share })
    return sum + amount
  }, 0)
  const subtotalPaise = totals.reduce((sum, amount) => sum + amount, 0)
  if (!Number.isSafeInteger(itemTotalPaise) || !Number.isSafeInteger(subtotalPaise)) throw new Error('Bill total is too large to calculate safely.')
  if (subtotalPaise !== itemTotalPaise) throw new Error('Something isn’t adding up. Please check your allocations.')
  if (discountPaise > itemTotalPaise + taxPaise + chargePaise) throw new Error('Discount cannot exceed the total bill amount.')
  const taxes = splitInteger(taxPaise, totals)
  const discounts = splitInteger(discountPaise, totals)
  const charges = splitInteger(chargePaise, totals)
  const people = participants.map((participant, index) => ({
    ...participant,
    subtotalPaise: totals[index],
    taxPaise: taxes[index],
    discountPaise: discounts[index],
    chargePaise: charges[index],
    amountOwedPaise: totals[index] + taxes[index] - discounts[index] + charges[index],
  }))
  const grandTotalPaise = itemTotalPaise + taxPaise - discountPaise + chargePaise
  if (people.reduce((sum, person) => sum + person.amountOwedPaise, 0) !== grandTotalPaise) throw new Error('Something isn’t adding up. Please check your allocations.')
  return { people, itemTotalPaise, subtotalPaise, taxPaise, discountPaise, chargePaise, grandTotalPaise }
}

export function suggestSettlements(people) {
  const balances = people.map((person, index) => ({ index, value: person.paidPaise - person.amountOwedPaise }))
  const debtors = balances.filter((item) => item.value < 0).map((item) => ({ ...item, value: -item.value })).sort((a, b) => b.value - a.value)
  const creditors = balances.filter((item) => item.value > 0).map((item) => ({ ...item })).sort((a, b) => b.value - a.value)
  const settlements = []
  let debtorIndex = 0
  let creditorIndex = 0
  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const amountPaise = Math.min(debtors[debtorIndex].value, creditors[creditorIndex].value)
    settlements.push({ from: debtors[debtorIndex].index, to: creditors[creditorIndex].index, amountPaise })
    debtors[debtorIndex].value -= amountPaise
    creditors[creditorIndex].value -= amountPaise
    if (debtors[debtorIndex].value === 0) debtorIndex += 1
    if (creditors[creditorIndex].value === 0) creditorIndex += 1
  }
  return settlements
}
