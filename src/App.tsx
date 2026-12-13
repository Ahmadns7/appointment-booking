import { useEffect, useMemo, useState } from 'react'

type Service = { id: string; name: string; minutes: number; price: number; blurb: string; icon: string }
type Booking = {
  ref: string
  serviceId: string
  staffId: string
  date: string
  time: string
  name: string
  phone: string
  createdAt: string
}

const services: Service[] = [
  { id: 'consult', name: 'Skin consultation', minutes: 30, price: 15000, blurb: 'A one-to-one assessment and a routine built for your skin.', icon: '◎' },
  { id: 'facial', name: 'Signature facial', minutes: 60, price: 35000, blurb: 'Deep cleanse, gentle exfoliation, and a hydrating finish.', icon: '✦' },
  { id: 'haircut', name: 'Haircut & styling', minutes: 45, price: 12000, blurb: 'Consultation, precision cut, wash, and finish.', icon: '✂' },
  { id: 'braids', name: 'Braiding session', minutes: 120, price: 45000, blurb: 'Protective styles by specialists. Hair included on request.', icon: '⬢' },
  { id: 'massage', name: 'Relaxation massage', minutes: 60, price: 30000, blurb: 'Full-body massage to reset after a long week.', icon: '◉' },
  { id: 'nails', name: 'Manicure & pedicure', minutes: 75, price: 20000, blurb: 'Shape, care, and polish with long-lasting gel options.', icon: '⬣' },
]

const staff = [
  { id: 'any', name: 'First available', role: 'Fastest option' },
  { id: 'amina', name: 'Amina Bello', role: 'Senior aesthetician' },
  { id: 'chidi', name: 'Chidi Okafor', role: 'Hair specialist' },
  { id: 'fatima', name: 'Fatima Sani', role: 'Massage therapist' },
]

const allTimes = ['09:00', '09:45', '10:30', '11:15', '12:00', '13:00', '13:45', '14:30', '15:15', '16:00', '16:45', '17:30']

const naira = (amount: number) => '₦' + amount.toLocaleString('en-NG')

function nextDays(count: number) {
  const days: Date[] = []
  const today = new Date()
  for (let i = 0; i < count; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    if (d.getDay() !== 0) days.push(d) // closed Sundays
  }
  return days
}

const iso = (d: Date) => d.toISOString().slice(0, 10)

// Deterministic "already booked" slots so the demo feels real without a backend.
function isSlotTaken(dateIso: string, time: string, staffId: string) {
  const seed = (dateIso + time + staffId).split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return seed % 4 === 0
}

function loadBookings(): Booking[] {
  try {
    return JSON.parse(localStorage.getItem('glow-bookings') ?? '[]') as Booking[]
  } catch {
    return []
  }
}

export default function App() {
  const days = useMemo(() => nextDays(14), [])
  const [step, setStep] = useState(1)
  const [serviceId, setServiceId] = useState<string | null>(null)
  const [staffId, setStaffId] = useState('any')
  const [date, setDate] = useState<string>(iso(days[0]))
  const [time, setTime] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [bookings, setBookings] = useState<Booking[]>(loadBookings)
  const [confirmed, setConfirmed] = useState<Booking | null>(null)
  const [showMine, setShowMine] = useState(false)

  const service = services.find((s) => s.id === serviceId)
  const staffMember = staff.find((s) => s.id === staffId)

  useEffect(() => {
    localStorage.setItem('glow-bookings', JSON.stringify(bookings))
  }, [bookings])

  const takenByMe = (t: string) =>
    bookings.some((b) => b.date === date && b.time === t && (staffId === 'any' || b.staffId === staffId || b.staffId === 'any'))

  function confirm() {
    if (!service || !time || !name.trim() || !phone.trim()) return
    const booking: Booking = {
      ref: 'GLW-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
      serviceId: service.id,
      staffId,
      date,
      time,
      name: name.trim(),
      phone: phone.trim(),
      createdAt: new Date().toISOString(),
    }
    setBookings([booking, ...bookings])
    setConfirmed(booking)
    setStep(4)
  }

  function reset() {
    setStep(1)
    setServiceId(null)
    setTime(null)
    setConfirmed(null)
    setShowMine(false)
  }

  const prettyDate = (dateIso: string) =>
    new Date(dateIso + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="min-h-screen bg-rose-50 text-slate-700 dark:bg-slate-950 dark:text-slate-300">
      <header className="border-b border-rose-100 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <p className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-rose-400 to-amber-400 text-white shadow-lg shadow-rose-400/30">✦</span>
            Glow Studio
          </p>
          <button
            onClick={() => setShowMine(!showMine)}
            className="rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-900 dark:text-rose-300"
          >
            My bookings{bookings.length > 0 ? ` (${bookings.length})` : ''}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Book your appointment</h1>
        <p className="mt-2 max-w-2xl">Pick a service, choose a time that suits you, and we will hold your slot. No account needed — just your name and phone number.</p>

        {showMine && (
          <section className="mt-8 rounded-3xl border border-rose-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-extrabold text-slate-900 dark:text-white">My bookings</h2>
            {bookings.length === 0 ? (
              <p className="mt-2 text-sm">You have no bookings yet. Your confirmed appointments will appear here.</p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {bookings.map((b) => (
                  <li key={b.ref} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                    <span>
                      <strong className="text-slate-900 dark:text-white">{services.find((s) => s.id === b.serviceId)?.name}</strong>
                      {' · '}{prettyDate(b.date)} at {b.time}
                      {' · '}{staff.find((s) => s.id === b.staffId)?.name}
                      <span className="block text-xs text-slate-500">Ref {b.ref} · {b.name} · {b.phone}</span>
                    </span>
                    <button
                      onClick={() => setBookings(bookings.filter((x) => x.ref !== b.ref))}
                      className="rounded-full border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Progress */}
        <ol className="mt-10 flex flex-wrap gap-2 text-sm font-semibold">
          {['Service', 'Date & time', 'Your details', 'Confirmed'].map((label, i) => (
            <li
              key={label}
              className={`flex items-center gap-2 rounded-full px-4 py-2 ${step === i + 1 ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25' : step > i + 1 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-white text-slate-500 dark:bg-slate-900 dark:text-slate-400'}`}
            >
              <span aria-hidden="true">{step > i + 1 ? '✓' : i + 1}</span> {label}
            </li>
          ))}
        </ol>

        {step === 1 && (
          <section className="animate-fade-up mt-8">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">What would you like?</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s) => (
                <button
                  key={s.id}
                  onClick={() => { setServiceId(s.id); setStep(2) }}
                  className="rounded-3xl border border-rose-100 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-rose-300 hover:shadow-xl hover:shadow-rose-400/10 dark:border-slate-800 dark:bg-slate-900"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-rose-100 text-lg text-rose-600 dark:bg-rose-950 dark:text-rose-300">{s.icon}</span>
                  <span className="mt-4 block font-extrabold text-slate-900 dark:text-white">{s.name}</span>
                  <span className="mt-1 block text-sm leading-relaxed">{s.blurb}</span>
                  <span className="mt-4 flex items-center justify-between text-sm font-bold">
                    <span className="text-rose-600 dark:text-rose-300">{naira(s.price)}</span>
                    <span className="text-slate-500 dark:text-slate-400">{s.minutes} min</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 2 && service && (
          <section className="animate-fade-up mt-8 rounded-3xl border border-rose-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{service.name} — pick a date and time</h2>

            <h3 className="mt-6 text-sm font-bold uppercase tracking-wide text-slate-500">With</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {staff.map((member) => (
                <button
                  key={member.id}
                  onClick={() => { setStaffId(member.id); setTime(null) }}
                  aria-pressed={staffId === member.id}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${staffId === member.id ? 'bg-rose-500 text-white' : 'bg-rose-50 text-slate-700 hover:bg-rose-100 dark:bg-slate-800 dark:text-slate-200'}`}
                >
                  {member.name}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">{staffMember?.role}</p>

            <h3 className="mt-7 text-sm font-bold uppercase tracking-wide text-slate-500">Day</h3>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
              {days.map((d) => {
                const value = iso(d)
                return (
                  <button
                    key={value}
                    onClick={() => { setDate(value); setTime(null) }}
                    aria-pressed={date === value}
                    className={`min-w-16 shrink-0 rounded-2xl px-3 py-3 text-center transition ${date === value ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25' : 'bg-rose-50 hover:bg-rose-100 dark:bg-slate-800'}`}
                  >
                    <span className="block text-xs font-semibold uppercase">{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                    <span className="block text-lg font-extrabold">{d.getDate()}</span>
                    <span className="block text-xs">{d.toLocaleDateString('en-GB', { month: 'short' })}</span>
                  </button>
                )
              })}
            </div>

            <h3 className="mt-7 text-sm font-bold uppercase tracking-wide text-slate-500">Time</h3>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {allTimes.map((t) => {
                const taken = isSlotTaken(date, t, staffId) || takenByMe(t)
                return (
                  <button
                    key={t}
                    disabled={taken}
                    onClick={() => setTime(t)}
                    aria-pressed={time === t}
                    className={`rounded-full px-3 py-2.5 text-sm font-semibold transition ${taken ? 'cursor-not-allowed bg-slate-100 text-slate-400 line-through dark:bg-slate-800 dark:text-slate-600' : time === t ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25' : 'bg-rose-50 hover:bg-rose-100 dark:bg-slate-800'}`}
                  >
                    {t}
                  </button>
                )
              })}
            </div>

            <div className="mt-8 flex flex-wrap justify-between gap-3">
              <button onClick={() => setStep(1)} className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold dark:border-slate-700">← Back</button>
              <button
                disabled={!time}
                onClick={() => setStep(3)}
                className="rounded-full bg-rose-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition enabled:hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Continue{time ? ` · ${prettyDate(date)}, ${time}` : ''}
              </button>
            </div>
          </section>
        )}

        {step === 3 && service && time && (
          <section className="animate-fade-up mt-8 grid gap-5 lg:grid-cols-[1fr_320px]">
            <form
              className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              onSubmit={(e) => { e.preventDefault(); confirm() }}
            >
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Your details</h2>
              <label className="mt-6 block text-sm font-semibold" htmlFor="name">Full name</label>
              <input
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aisha Muhammad"
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-rose-900"
              />
              <label className="mt-5 block text-sm font-semibold" htmlFor="phone">Phone / WhatsApp number</label>
              <input
                id="phone"
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 0803 123 4567"
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-200 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-rose-900"
              />
              <p className="mt-3 text-xs text-slate-500">We will send a reminder to this number before your appointment. No spam, ever.</p>
              <div className="mt-7 flex flex-wrap justify-between gap-3">
                <button type="button" onClick={() => setStep(2)} className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold dark:border-slate-700">← Back</button>
                <button className="rounded-full bg-rose-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition hover:bg-rose-400">
                  Confirm booking
                </button>
              </div>
            </form>

            <aside className="h-fit rounded-3xl bg-gradient-to-br from-rose-500 to-amber-500 p-6 text-white shadow-xl shadow-rose-500/20">
              <h2 className="font-extrabold">Your appointment</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-rose-100">Service</dt><dd className="text-right font-semibold">{service.name}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-rose-100">With</dt><dd className="text-right font-semibold">{staffMember?.name}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-rose-100">When</dt><dd className="text-right font-semibold">{prettyDate(date)}, {time}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-rose-100">Duration</dt><dd className="text-right font-semibold">{service.minutes} minutes</dd></div>
                <div className="flex justify-between gap-4 border-t border-white/25 pt-3 text-base"><dt>Pay at studio</dt><dd className="font-extrabold">{naira(service.price)}</dd></div>
              </dl>
            </aside>
          </section>
        )}

        {step === 4 && confirmed && (
          <section className="animate-fade-up mx-auto mt-8 max-w-xl rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-3xl text-emerald-600 dark:bg-emerald-950">✓</span>
            <h2 className="mt-5 text-2xl font-extrabold text-slate-900 dark:text-white">You are booked, {confirmed.name.split(' ')[0]}.</h2>
            <p className="mt-2 text-sm leading-relaxed">
              {services.find((s) => s.id === confirmed.serviceId)?.name} with {staff.find((s) => s.id === confirmed.staffId)?.name}
              <br />{prettyDate(confirmed.date)} at {confirmed.time}
            </p>
            <p className="mt-5 inline-block rounded-full bg-rose-50 px-4 py-2 text-sm font-bold text-rose-600 dark:bg-slate-800 dark:text-rose-300">
              Booking reference: {confirmed.ref}
            </p>
            <p className="mt-4 text-xs text-slate-500">A reminder will be sent to {confirmed.phone}. Please arrive 5 minutes early.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button onClick={reset} className="rounded-full bg-rose-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition hover:bg-rose-400">
                Book another
              </button>
              <button onClick={() => setShowMine(true)} className="rounded-full border border-slate-300 px-6 py-2.5 text-sm font-semibold dark:border-slate-700">
                View my bookings
              </button>
            </div>
          </section>
        )}

        <footer className="mt-16 border-t border-rose-100 pt-6 text-center text-xs text-slate-500 dark:border-slate-800">
          Glow Studio · Open Monday–Saturday, 9:00–18:00 · A demo booking system by MercuReal Tech Solutions
        </footer>
      </main>
    </div>
  )
}
