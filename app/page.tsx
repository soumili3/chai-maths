'use client'

import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, CircleHelp, Coffee, Copy, IndianRupee, LayoutDashboard, Plus, ReceiptText, Search, Settings2, ShieldCheck, Sparkles, Users, Wallet, X } from 'lucide-react'
import { calculateBill, formatINR, suggestSettlements, toPaise } from '../lib/bill-calculations.mjs'

type Person = { name: string; paidPaise: number }
type Item = { name: string; unitPricePaise: number; quantity: number; participantIndexes: number[]; category: string }
type SavedBill = { id: string; title: string; venue: string; createdAt: string; people: Person[]; items: Item[]; result: ReturnType<typeof calculateBill> }
const currency = (paise: number) => formatINR(paise)

export default function Page() {
  const [tab, setTab] = useState('Overview')
  const [bills, setBills] = useState<SavedBill[]>([])
  const [active, setActive] = useState<SavedBill | null>(null)
  const [creating, setCreating] = useState(false)
  const [toast, setToast] = useState('')
  const [upI, setUpI] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2600) }
  const totalSpent = bills.reduce((sum, bill) => sum + bill.result.grandTotalPaise, 0)
  const openBill = (bill: SavedBill) => { setActive(bill); setCreating(false) }
  const removeBill = (id: string) => { setBills((current) => current.filter((bill) => bill.id !== id)); setActive(null); notify('Bill removed.') }
  const saveBill = (bill: SavedBill) => { setBills((current) => [bill, ...current]); setActive(bill); setCreating(false); notify('Bill split successfully! This guest bill is temporary.') }

  return <main className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={() => { setTab('Overview'); setActive(null); setCreating(false) }} aria-label="Chai Maths home"><span className="brand-mark"><Coffee size={21}/><span className="brand-rupee">₹</span></span><span>chai<span className="brand-light">maths</span><small>GOOD CHAI. CLEAN MATHS.</small></span></button>
      <div className="workspace-label">YOUR SPACE</div>
      <nav className="nav-list" aria-label="Main navigation">
        {[['Overview', LayoutDashboard], ['Bills', ReceiptText], ['Friends', Users]].map(([label, Icon]: any) => <button key={label} className={`nav-link ${tab === label ? 'selected' : ''}`} onClick={() => { setTab(label); setActive(null); setCreating(false) }}><Icon size={18}/>{label}{label === 'Bills' && <span className="nav-count">{bills.length}</span>}</button>)}
        <button className="nav-link mobile-new-bill" onClick={() => { setCreating(true); setActive(null) }}><Plus size={19}/><span>New Bill</span></button>
      </nav>
      <div className="sidebar-bottom"><button className="nav-link settings-link" onClick={() => setSettingsOpen(true)}><Settings2 size={18}/> Settings</button></div>
    </aside>
    <section className="main-area">
      <header className="topbar"><div className="crumb">My space <span>/</span> <b>{active ? 'Bill details' : creating ? 'New bill' : tab}</b></div><div className="top-actions"><button className="avatar" aria-label="Guest profile" onClick={() => setSettingsOpen(true)}>G</button></div></header>
      {active ? <BillDetail bill={active} onBack={() => setActive(null)} onChange={(updated) => { setBills((all) => all.map((bill) => bill.id === updated.id ? updated : bill)); setActive(updated) }} onDelete={removeBill} upI={upI}/> : creating ? <BillWizard onCancel={() => setCreating(false)} onSave={saveBill}/> : tab === 'Friends' ? <FriendsView onCreate={() => notify('Friend groups need an account and database connection.')}/> : tab === 'Bills' ? <BillsView bills={bills} onCreate={() => setCreating(true)} onOpen={openBill} onDelete={removeBill}/> : <Dashboard bills={bills} totalSpent={totalSpent} onCreate={() => setCreating(true)} onViewBills={() => setTab('Bills')} onViewFriends={() => setTab('Friends')}/>}
    </section>
    {toast && <div className="toast" role="status"><CheckCircle2 size={17}/>{toast}</div>}
    {settingsOpen && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSettingsOpen(false) }}><section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title"><button className="close-button" onClick={() => setSettingsOpen(false)} aria-label="Close settings"><X/></button><div className="eyebrow">YOUR PREFERENCES</div><h2 id="settings-title">A few little things</h2><p className="muted">Guest mode keeps everything temporary. No account, no cloud storage.</p><label className="field-label" htmlFor="upi">Your UPI ID <span>optional</span></label><input id="upi" className="text-input" placeholder="name@bank" value={upI} onChange={(event) => setUpI(event.target.value)} /><p className="field-hint">Used only to show a copyable payment ID on your bill. We never process payments.</p><button className="primary-button full-button" onClick={() => { setSettingsOpen(false); notify(upI ? 'UPI ID set for this session.' : 'Settings saved for this session.') }}>Save settings <ArrowRight size={17}/></button></section></div>}
  </main>
}

function Dashboard({ bills, totalSpent, onCreate, onViewBills, onViewFriends }: { bills: SavedBill[]; totalSpent: number; onCreate: () => void; onViewBills: () => void; onViewFriends: () => void }) {
  const pendingPaise = bills.reduce((sum, bill) => sum + bill.result.people.reduce((billSum, person, index) => billSum + Math.max(0, person.amountOwedPaise - (bill.people[index]?.paidPaise ?? 0)), 0), 0)
  const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'long' }).format(new Date()).toUpperCase()
  return <div className="content-wrap dashboard-content">
    <div className="dashboard-header"><div><div className="eyebrow">{weekday}, OVER CHAI</div><h1>Hey, ready for some chai?</h1><p>Good company, clear calculations. That’s the whole idea.</p></div><button className="primary-button dashboard-create" onClick={onCreate}><Plus size={18}/> Split a bill</button></div>
    <section className="hero-strip" aria-labelledby="hero-title">
      <div className="hero-copy">
        <span className="hero-tag"><Sparkles size={14}/> THE FRIENDSHIP-FRIENDLY CALCULATOR</span>
        <h2 id="hero-title">Every chai has a story.<br/><span>Every bill has a solution.</span></h2>
        <p>Split food bills with friends in seconds. No awkward calculations. No confusion.</p>
        <div className="hero-actions"><button className="hero-button" onClick={onCreate}>Split a Bill <ArrowRight size={17}/></button><a className="text-link" href="#quick-actions-title">Explore how it works <ArrowRight size={14}/></a></div>
        <div className="hero-proof"><span><Check size={14}/> Exact to the paisa</span><span><Check size={14}/> No sign-up needed</span></div>
      </div>
      <div className="receipt-art" role="img" aria-label="Decorative receipt with a steaming chai cup and a sample bill total">
        <div className="receipt-top"><span>CHAI MATHS</span><span>TABLE NO. 04</span></div>
        <div className="receipt-steam" aria-hidden="true"><i/><i/><i/></div>
        <div className="cup-doodle" aria-hidden="true"><span className="cup-tea">₹</span><span className="cup-handle"/></div>
        <div className="receipt-line"/>
        <div className="receipt-row"><span>5 friends</span><b>1 bill</b></div>
        <div className="receipt-row"><span>awkward maths</span><b>₹0.00</b></div>
        <div className="receipt-total"><span>YOUR SHARE</span><strong><em>₹</em>48.50</strong></div>
        <span className="receipt-stamp">ALL GOOD</span>
      </div>
    </section>
    <section className="overview-stats" aria-label="Financial summary">
      <Stat icon={ReceiptText} label="Bills split" value={String(bills.length)} />
      <Stat icon={IndianRupee} label="Total bill value" value={currency(totalSpent)} />
      <Stat icon={Wallet} label="Pending settlements" value={currency(pendingPaise)} />
    </section>
    <section className="quick-actions" aria-labelledby="quick-actions-title">
      <h2 id="quick-actions-title">Quick actions</h2>
      <div className="quick-action-list"><button className="quick-action" onClick={onViewBills}><ReceiptText size={18}/><span><b>Browse bills</b><small>Search and manage your splits</small></span><ArrowRight size={17}/></button><button className="quick-action" onClick={onViewFriends}><Users size={18}/><span><b>Friends</b><small>See your chai groups</small></span><ArrowRight size={17}/></button></div>
    </section>
  </div>
}

function BillsView({ bills, onCreate, onOpen, onDelete }: { bills: SavedBill[]; onCreate: () => void; onOpen: (bill: SavedBill) => void; onDelete: (id: string) => void }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Settled'>('All')
  const filteredBills = bills.filter((bill) => {
    const matchesQuery = `${bill.title} ${bill.venue} ${bill.people.map((person) => person.name).join(' ')}`.toLowerCase().includes(query.trim().toLowerCase())
    const settled = bill.result.people.every((person, index) => (bill.people[index]?.paidPaise ?? 0) >= person.amountOwedPaise)
    return matchesQuery && (filter === 'All' || (filter === 'Settled' ? settled : !settled))
  })
  return <div className="content-wrap dashboard-content bills-content">
    <div className="dashboard-header"><div><div className="eyebrow">YOUR SPACE</div><h1>Bills</h1><p>Find, review, and manage your bill splits.</p></div><button className="primary-button dashboard-create" onClick={onCreate}><Plus size={18}/> New Bill</button></div>
    <div className="bills-toolbar"><label className="bill-search"><Search size={17}/><span className="sr-only">Search bills</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search bills, places, or friends"/></label><label className="bill-filter"><span className="sr-only">Filter bills</span><select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}><option>All</option><option>Pending</option><option>Settled</option></select></label></div>
    <div className="bills-list-heading"><h2>{filter === 'All' ? 'All bills' : `${filter} bills`}</h2><span>{filteredBills.length} {filteredBills.length === 1 ? 'bill' : 'bills'}</span></div>
    {filteredBills.length ? <div className="bill-list">{filteredBills.map((bill) => {
      const settled = bill.result.people.every((person, index) => (bill.people[index]?.paidPaise ?? 0) >= person.amountOwedPaise)
      return <div className="bill-row" key={bill.id}><button className="bill-open" onClick={() => onOpen(bill)} aria-label={`Open ${bill.title}`}><span className="bill-icon"><ReceiptText size={19}/></span><span className="bill-info"><b>{bill.title}</b><small>{bill.venue}<i/> {new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(new Date(bill.createdAt))}</small></span><span className="participant-avatars" aria-label={`${bill.people.length} participants`}>{bill.people.slice(0, 3).map((person, index) => <span key={`${person.name}-${index}`} title={person.name}>{person.name.slice(0, 1).toUpperCase()}</span>)}{bill.people.length > 3 && <span className="avatar-overflow">+{bill.people.length - 3}</span>}</span><span className={`settlement-status ${settled ? 'is-settled' : ''}`}>{settled ? 'Settled' : 'Pending'}</span><span className="bill-amount">{currency(bill.result.grandTotalPaise)}</span><ArrowRight className="row-arrow" size={17}/></button><button aria-label={`Delete ${bill.title}`} title={`Delete ${bill.title}`} className="delete-bill" onClick={() => onDelete(bill.id)}><X size={16}/></button></div>
    })}</div> : <div className="empty-state"><h3>{bills.length ? 'No matching bills' : 'No bills yet'}</h3><p>{bills.length ? 'Try a different search or filter.' : 'Create your first bill to see it here.'}</p>{!bills.length && <button className="primary-button" onClick={onCreate}><Plus size={17}/> Create first bill</button>}</div>}
  </div>
}

function Stat({ icon: Icon, label, value }: { icon: typeof ReceiptText; label: string; value: string }) { return <div className="stat-card"><Icon size={19} aria-hidden="true"/><span>{label}</span><strong className="font-mono tabular-nums">{value}</strong></div> }

function BillWizard({ onCancel, onSave }: { onCancel: () => void; onSave: (bill: SavedBill) => void }) {
  const [step, setStep] = useState(0)
  const [title, setTitle] = useState('')
  const [venue, setVenue] = useState('')
  const [people, setPeople] = useState<Person[]>([{ name: '', paidPaise: 0 }, { name: '', paidPaise: 0 }])
  const [items, setItems] = useState<Item[]>([])
  const [itemName, setItemName] = useState('')
  const [itemPrice, setItemPrice] = useState('')
  const [itemQuantity, setItemQuantity] = useState('1')
  const [selected, setSelected] = useState<number[]>([0, 1])
  const [tax, setTax] = useState('0')
  const [discount, setDiscount] = useState('0')
  const [charge, setCharge] = useState('0')
  const [error, setError] = useState('')
  let result: ReturnType<typeof calculateBill> | null = null
  try { if (people.every((person) => person.name.trim()) && items.length) result = calculateBill({ participants: people, items, taxPaise: toPaise(tax || '0'), discountPaise: toPaise(discount || '0'), chargePaise: toPaise(charge || '0') }) } catch { result = null }
  const addPerson = () => { if (people.length >= 30) return; setPeople([...people, { name: '', paidPaise: 0 }]) }
  const updatePerson = (index: number, name: string) => setPeople(people.map((person, i) => i === index ? { ...person, name } : person))
  const addItem = () => { try { if (!itemName.trim()) throw new Error('Add an item name first.'); const unitPricePaise = toPaise(itemPrice); const quantity = Number(itemQuantity); if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new Error('Quantity must be between 1 and 99.'); const participantIndexes = selected.length ? selected : people.map((_, index) => index); setItems([...items, { name: itemName.trim(), unitPricePaise, quantity, participantIndexes, category: 'Food & drink' }]); setItemName(''); setItemPrice(''); setItemQuantity('1'); setError('') } catch (e) { setError((e as Error).message) } }
  const next = () => { setError(''); if (step === 0 && !title.trim()) return setError('Give this chai session a name.'); if (step === 1 && (people.some((person) => !person.name.trim()) || new Set(people.map((person) => person.name.trim().toLowerCase())).size !== people.length)) return setError('Add a unique name for every friend.'); if (step === 2 && !items.length) return setError('Add at least one item to continue.'); if (step < 4) setStep(step + 1) }
  const finish = () => { if (!result) return setError('Something isn’t adding up. Please check your allocations.'); onSave({ id: crypto.randomUUID(), title: title.trim(), venue: venue.trim() || 'Chai stop', createdAt: new Date().toISOString(), people: people.map((person) => ({ ...person, name: person.name.trim() })), items, result }) }
  const steps = ['Session', 'Friends', 'Order', 'Extras', 'Review']
  return <div className="content-wrap wizard-wrap"><button className="back-link" onClick={onCancel}><ArrowLeft size={16}/> Back to your space</button><div className="wizard-heading"><div><div className="eyebrow">LET’S MAKE IT FAIR</div><h1>Start a chai session</h1><p>A few details, and you’re back to the good conversation.</p></div><span className="guest-pill"><ShieldCheck size={14}/> Guest mode</span></div><div className="stepper">{steps.map((name, index) => <button key={name} className={`step ${step === index ? 'current' : step > index ? 'completed' : ''}`} onClick={() => index < step && setStep(index)}><span>{step > index ? <Check size={14}/> : index + 1}</span><b>{name}</b></button>)}</div><div className="wizard-card">
    {step === 0 && <><div className="step-kicker">STEP 1 OF 5</div><h2>Where did the chai happen?</h2><p className="muted">A name you’ll remember by. Keep it casual.</p><label className="field-label" htmlFor="session-name">Session name</label><input id="session-name" className="text-input" placeholder="e.g. Evening Chai at Campus Canteen" value={title} onChange={(e) => setTitle(e.target.value)}/><label className="field-label" htmlFor="venue">Place <span>optional</span></label><input id="venue" className="text-input" placeholder="e.g. The canteen near the library" value={venue} onChange={(e) => setVenue(e.target.value)}/></>}
    {step === 1 && <><div className="step-kicker">STEP 2 OF 5</div><h2>Who’s at the table?</h2><p className="muted">Just first names are fine. Up to 30 friends.</p><div className="people-inputs">{people.map((person, index) => <div className="person-input" key={index}><span className="person-number">{String(index + 1).padStart(2, '0')}</span><input aria-label={`Friend ${index + 1} name`} className="text-input" placeholder={index === 0 ? 'Your name' : `Friend ${index + 1}`} value={person.name} onChange={(e) => updatePerson(index, e.target.value)}/>{people.length > 1 && <button className="icon-button" aria-label={`Remove friend ${index + 1}`} onClick={() => setPeople(people.filter((_, i) => i !== index))}><X size={16}/></button>}</div>)}</div><button className="add-friend" onClick={addPerson} disabled={people.length >= 30}><Plus size={16}/> Add another friend <span>{people.length}/30</span></button></>}
    {step === 2 && <><div className="step-kicker">STEP 3 OF 5</div><h2>What did you order?</h2><p className="muted">Add each dish or drink. Choose who shared it.</p><div className="item-form"><input aria-label="Item name" className="text-input" placeholder="Masala chai" value={itemName} onChange={(e) => setItemName(e.target.value)}/><div className="money-field"><span>₹</span><input aria-label="Item price in rupees" inputMode="decimal" className="text-input" placeholder="Price" value={itemPrice} onChange={(e) => setItemPrice(e.target.value)}/></div><div className="qty-field"><label htmlFor="quantity">Qty</label><input id="quantity" type="number" min="1" max="99" className="text-input" value={itemQuantity} onChange={(e) => setItemQuantity(e.target.value)}/></div><button className="icon-add" onClick={addItem} aria-label="Add item"><Plus size={20}/></button></div><div className="assign-label">SHARED BY</div><div className="people-chips">{people.map((person, index) => <button key={index} className={`person-chip ${selected.includes(index) ? 'active' : ''}`} onClick={() => setSelected(selected.includes(index) ? selected.filter((i) => i !== index) : [...selected, index])}>{selected.includes(index) && <Check size={12}/>} {person.name || `Friend ${index + 1}`}</button>)}</div>{items.length > 0 && <div className="added-items">{items.map((item, index) => <div className="added-item" key={index}><span className="item-bullet"><Coffee size={14}/></span><span><b>{item.name}</b><small>{item.quantity} × {currency(item.unitPricePaise)} · split between {item.participantIndexes.length}</small></span><strong>{currency(item.unitPricePaise * item.quantity)}</strong><button className="icon-button" aria-label={`Remove ${item.name}`} onClick={() => setItems(items.filter((_, i) => i !== index))}><X size={15}/></button></div>)}</div>}{!items.length && <div className="tip-box"><Sparkles size={16}/><span>Tip: select a few names for shared plates, or leave everyone selected for chai for the table.</span></div>}</>}
    {step === 3 && <><div className="step-kicker">STEP 4 OF 5</div><h2>Anything extra on the bill?</h2><p className="muted">Tax, a discount, or the delivery fee. All split fairly by each person’s share.</p><div className="adjustments">{[['Tax / GST', tax, setTax], ['Discount', discount, setDiscount], ['Other charge', charge, setCharge]].map(([label, value, setter]: any, index) => <label className="adjustment-row" key={label}><span className="adjustment-mark">{index === 0 ? '+' : index === 1 ? '−' : '+'}</span><span><b>{label}</b><small>{index === 1 ? 'Reduces the bill' : 'Added to the bill'}</small></span><div className="money-field"><span>₹</span><input aria-label={label} inputMode="decimal" className="text-input" value={value} onChange={(e) => setter(e.target.value)}/></div></label>)}</div><div className="tip-box"><ShieldCheck size={16}/><span>Tax and extras are split proportionally. Discounts reduce everyone’s share proportionally, to the paisa.</span></div></>}
    {step === 4 && <><div className="step-kicker">STEP 5 OF 5</div><h2>Looks fair to us.</h2><p className="muted">Here’s the full split. You can go back and change anything.</p>{result ? <><div className="review-total"><span>EVERYONE TOGETHER</span><strong>{currency(result.grandTotalPaise)}</strong><small>Item total {currency(result.itemTotalPaise)}{result.taxPaise ? ` · Tax ${currency(result.taxPaise)}` : ''}{result.discountPaise ? ` · Discount −${currency(result.discountPaise)}` : ''}{result.chargePaise ? ` · Other ${currency(result.chargePaise)}` : ''}</small></div><div className="review-people">{result.people.map((person, index) => <div key={index} className="review-person"><span className="person-avatar">{person.name.charAt(0).toUpperCase()}</span><span><b>{person.name}</b><small>{items.filter((item) => item.participantIndexes.includes(index)).length} items assigned</small></span><strong>{currency(person.amountOwedPaise)}</strong></div>)}</div><div className="balance-note"><CheckCircle2 size={17}/><span>Every paisa accounted for. Shares add up exactly.</span></div></> : <div className="error-box">Add friends and at least one item to review this bill.</div>}</>}
    {error && <div className="error-box" role="alert">{error}</div>}</div><div className="wizard-footer"><div className="wizard-actions">{step > 0 ? <button className="secondary-button" onClick={() => { setStep(step - 1); setError('') }}><ArrowLeft size={16}/> Back</button> : <button className="secondary-button" onClick={onCancel}>Cancel</button>}{step < 4 ? <button className="primary-button" onClick={next}>Continue <ArrowRight size={16}/></button> : <button className="primary-button" onClick={finish} disabled={!result}><Check size={17}/> Split this bill</button>}</div>
  <p className="temporary-note"><ShieldCheck size={14}/> Guest bills are temporary and disappear when you leave this session.</p></div></div>
}

function BillDetail({ bill, onBack, onChange, onDelete, upI }: { bill: SavedBill; onBack: () => void; onChange: (bill: SavedBill) => void; onDelete: (id: string) => void; upI: string }) {
  const settlements = useMemo(() => suggestSettlements(bill.result.people.map((person, index) => ({ ...person, paidPaise: bill.people[index]?.paidPaise ?? 0 }))), [bill])
  const markPaid = (index: number) => { const people = bill.people.map((person, i) => i === index ? { ...person, paidPaise: person.paidPaise === bill.result.people[i].amountOwedPaise ? 0 : bill.result.people[i].amountOwedPaise } : person); onChange({ ...bill, people }) }
  const allPaid = bill.result.people.every((person, index) => (bill.people[index]?.paidPaise ?? 0) >= person.amountOwedPaise)
  const copyShare = async () => { const text = `${bill.title} — ${currency(bill.result.grandTotalPaise)} total\n${bill.result.people.map((person) => `${person.name}: ${currency(person.amountOwedPaise)}`).join('\n')}\nSplit the bill, not the friendship. — Chai Maths`; try { await navigator.clipboard.writeText(text); alert('Bill breakdown copied to clipboard.') } catch { alert(text) } }
  const upiLink = upI ? `upi://pay?pa=${encodeURIComponent(upI)}&am=${(bill.result.grandTotalPaise / 100).toFixed(2)}&cu=INR&tn=${encodeURIComponent(bill.title)}` : ''
  return <div className="content-wrap detail-wrap"><button className="back-link" onClick={onBack}><ArrowLeft size={16}/> Back to bills</button><div className="detail-heading"><div><div className="eyebrow">CHAI SESSION</div><h1>{bill.title}</h1><p>{bill.venue} <i/> {new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(bill.createdAt))}</p></div><button className="secondary-button share-button" onClick={copyShare}><Copy size={16}/> Copy breakdown</button></div><div className="detail-grid"><section className="detail-panel"><div className="panel-head"><div><div className="eyebrow">THE ORDER</div><h2>What hit the table</h2></div><span className="item-count">{bill.items.length} ITEMS</span></div><div className="order-list">{bill.items.map((item, index) => <div className="order-row" key={index}><span className="order-icon"><Coffee size={16}/></span><span className="order-copy"><b>{item.name}</b><small>{item.quantity} × {currency(item.unitPricePaise)} · {item.participantIndexes.map((i) => bill.people[i]?.name).filter(Boolean).join(', ')}</small></span><strong>{currency(item.unitPricePaise * item.quantity)}</strong></div>)}</div><div className="detail-total"><span>Bill total <small>Exact to the paisa</small></span><strong>{currency(bill.result.grandTotalPaise)}</strong></div><div className="payment-caveat"><ShieldCheck size={15}/> Payments are tracked manually. Chai Maths never verifies transfers automatically.</div><button className="delete-session" onClick={() => onDelete(bill.id)}><X size={15}/> Delete bill</button></section><section className="detail-panel people-panel"><div className="panel-head"><div><div className="eyebrow">THE SPLIT</div><h2>Everyone’s share</h2></div><span className={`settled-pill ${allPaid ? 'is-settled' : ''}`}>{allPaid ? <><CheckCircle2 size={13}/> ALL SETTLED</> : 'PAYMENTS TRACKED'}</span></div><div className="share-list">{bill.result.people.map((person, index) => { const paid = bill.people[index]?.paidPaise ?? 0; return <div className="share-row" key={index}><span className="person-avatar">{person.name.charAt(0).toUpperCase()}</span><span className="share-person"><b>{person.name}</b><small>{paid >= person.amountOwedPaise && person.amountOwedPaise > 0 ? 'Paid in full' : paid > 0 ? `${currency(paid)} received` : 'Not paid yet'}</small></span><strong>{currency(person.amountOwedPaise)}</strong><button className={`paid-toggle ${paid >= person.amountOwedPaise && person.amountOwedPaise > 0 ? 'paid' : ''}`} aria-label={`${paid >= person.amountOwedPaise ? 'Unmark' : 'Mark'} ${person.name} as paid`} onClick={() => markPaid(index)}>{paid >= person.amountOwedPaise && person.amountOwedPaise > 0 ? <Check size={14}/> : <span/>}</button></div> })}</div>{upI && <a className="upi-button" href={upiLink}><IndianRupee size={16}/> Pay to {upI}<span>Opens UPI app</span></a>}<div className="settlement-card"><div className="settlement-title"><Wallet size={16}/><b>Suggested settlements</b></div>{settlements.length ? settlements.map((settlement, index) => <div className="settlement-row" key={index}><span>{bill.people[settlement.from].name} <ArrowRight size={13}/> {bill.people[settlement.to].name}</span><b>{currency(settlement.amountPaise)}</b></div>) : <p>{allPaid ? 'All settled. Chai on everyone!' : 'No settlements needed yet.'}</p>}<small>Suggestions only — not completed transactions.</small></div></section></div><div className="audit-note"><ShieldCheck size={16}/><span>Payment updates are guest-only session notes, not verified payments. Don’t share banking passwords, card details, or UPI PINs.</span></div></div>
}
function FriendsView({ onCreate }: { onCreate: () => void }) { return <div className="content-wrap"><div className="welcome-row"><div><div className="eyebrow">YOUR PEOPLE</div><h1>Better together.</h1><p>Keep your regular chai gang close at hand.</p></div></div><div className="empty-state friends-empty"><div className="empty-cup"><Users size={25}/></div><h3>Friend groups need an account</h3><p>Group invites, shared bills, and member-only access need secure sign-in and a connected database. We’re keeping guest mode private instead.</p><button className="secondary-button" onClick={onCreate}><CircleHelp size={16}/> Why is this unavailable?</button></div></div>}
