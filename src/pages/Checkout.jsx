import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { SECTIONS } from '../components/SeatGrid'

function parseSeat(seatId) {
  const parts = seatId.split('-')
  const section = SECTIONS.find(s => s.key === parts[0])
  return {
    secKey:   parts[0],
    blockId:  parts[1],
    row:      Number(parts[2]) + 1,
    seat:     Number(parts[3]) + 1,
    label:    section?.label ?? parts[0].toUpperCase(),
    badge:    section?.badge ?? '',
  }
}

function genTicketNo() {
  return 'TKT-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 5).toUpperCase()
}

function genRef() {
  return 'BKG-' + Math.random().toString(36).substring(2, 9).toUpperCase()
}

function formatTs(iso) {
  return new Date(iso).toLocaleString('en-PH', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
}

export default function Checkout() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [paid, setPaid] = useState(false)
  const [booking, setBooking] = useState(null)
  const [form, setForm] = useState({ name: '', card: '', expiry: '', cvv: '' })

  if (!state) return (
    <div className="text-center mt-20 bg-gray-950 min-h-screen">
      <p className="text-gray-400">No order found.</p>
      <button onClick={() => navigate('/dashboard')} className="mt-4 text-purple-400 hover:underline text-sm">
        ← Back to Dashboard
      </button>
    </div>
  )

  const { event, selected, totalPrice, chosenDate } = state
  const displayDate  = chosenDate?.date  ?? event.date
  const displayVenue = chosenDate?.venue ?? event.venue

  const handlePay = e => {
    e.preventDefault()
    const purchasedAt = new Date().toISOString()
    const ref = genRef()

    // Build individual tickets — one per seat
    const tickets = selected.map(sid => {
      const p = parseSeat(sid)
      return {
        ticketNo:    genTicketNo(),
        seatId:      sid,
        category:    p.label,
        block:       p.blockId,
        row:         p.row,
        seat:        p.seat,
        price:       event.price[p.secKey],
        badge:       p.badge,
      }
    })

    const newBooking = {
      ref,
      eventId:     event.id,
      eventTitle:  event.title,
      eventDate:   displayDate,
      eventVenue:  displayVenue,
      eventImage:  event.image,
      holderName:  form.name,
      tickets,
      totalPrice,
      purchasedAt,
      userEmail:   user?.email,
    }

    // Persist sold seats
    const soldKey = `ct_sold_${event.id}`
    const existing = JSON.parse(localStorage.getItem(soldKey) || '[]')
    localStorage.setItem(soldKey, JSON.stringify([...new Set([...existing, ...selected])]))

    // Persist booking
    const bookingsKey = `ct_bookings_${user?.email}`
    const bookings = JSON.parse(localStorage.getItem(bookingsKey) || '[]')
    localStorage.setItem(bookingsKey, JSON.stringify([newBooking, ...bookings]))

    setBooking(newBooking)
    setPaid(true)
  }

  if (paid && booking) return (
    <div className="min-h-screen bg-gray-950 px-4 py-10">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🎉</div>
          <h1 className="text-2xl font-extrabold text-white">Booking Confirmed!</h1>
          <p className="text-gray-400 text-sm mt-1">Booking Ref: <span className="text-purple-400 font-mono font-bold">{booking.ref}</span></p>
        </div>

        {/* Individual tickets */}
        <div className="space-y-4">
          {booking.tickets.map((t, i) => (
            <TicketSlip key={t.ticketNo} ticket={t} booking={booking} index={i + 1} total={booking.tickets.length} />
          ))}
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={() => navigate('/bookings')} className="flex-1 bg-purple-600 hover:bg-purple-500 py-3 rounded-xl font-bold transition text-sm">
            My Tickets
          </button>
          <button onClick={() => navigate('/dashboard')} className="flex-1 bg-gray-800 hover:bg-gray-700 py-3 rounded-xl font-bold transition text-sm">
            Browse Events
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <main className="bg-gray-950 min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-300 text-sm mb-5 flex items-center gap-1 transition">
          ← Back to Seat Selection
        </button>
        <h1 className="text-2xl font-extrabold text-white mb-6">Checkout</h1>

        {/* Order Summary */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-5">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Order Summary</h2>
          <p className="text-white font-bold text-lg">{event.title}</p>
          <p className="text-gray-400 text-sm mt-0.5 mb-5">{displayDate} · {displayVenue}</p>
          <div className="space-y-2.5">
            {selected.map(sid => {
              const p = parseSeat(sid)
              return (
                <div key={sid} className="flex justify-between items-center text-sm">
                  <span className="text-gray-300">{p.label} · Block {p.blockId} · Row {p.row}, Seat {p.seat}</span>
                  <span className="text-white font-semibold">₱{event.price[p.secKey].toLocaleString()}</span>
                </div>
              )
            })}
          </div>
          <div className="border-t border-gray-700 mt-5 pt-4 flex justify-between items-center">
            <span className="font-bold text-gray-200">Total</span>
            <span className="text-2xl font-extrabold text-purple-400">₱{totalPrice.toLocaleString()}</span>
          </div>
        </div>

        {/* Payment Form */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-5">Payment Details</h2>
          <form onSubmit={handlePay} className="space-y-4">
            {[
              { key: 'name',   label: 'Cardholder Name', type: 'text',     placeholder: 'Juan dela Cruz' },
              { key: 'card',   label: 'Card Number',     type: 'text',     placeholder: '1234 5678 9012 3456' },
              { key: 'expiry', label: 'Expiry (MM/YY)',  type: 'text',     placeholder: '08/27' },
              { key: 'cvv',    label: 'CVV',             type: 'password', placeholder: '•••' },
            ].map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label className="text-sm font-medium text-gray-400 mb-1.5 block">{label}</label>
                <input
                  type={type}
                  required
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition"
                />
              </div>
            ))}
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 flex items-center gap-2 text-xs text-gray-500">
              <span>🔒</span> Mock payment — no real transaction will occur.
            </div>
            <button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-500 py-3.5 rounded-xl font-extrabold text-lg transition shadow-lg shadow-green-900/30 active:scale-95"
            >
              Pay ₱{totalPrice.toLocaleString()} 🔒
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}

function TicketSlip({ ticket, booking, index, total }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl">
      {/* Top bar */}
      <div className="bg-gradient-to-r from-purple-900 via-purple-700 to-purple-900 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-white font-extrabold text-sm tracking-wide">🎵 The Arena</span>
        </div>
        <span className="text-purple-200 text-xs font-mono">Ticket {index} of {total}</span>
      </div>

      {/* Tear line */}
      <TearLine />

      {/* Body */}
      <div className="px-5 py-4 space-y-3">
        {/* Event */}
        <div>
          <p className="text-white font-extrabold text-base leading-snug">{booking.eventTitle}</p>
          <p className="text-gray-400 text-xs mt-1">📅 {booking.eventDate} &nbsp;·&nbsp; 📍 {booking.eventVenue}</p>
        </div>

        {/* Ticket details grid */}
        <div className="grid grid-cols-2 gap-2">
          <InfoCell label="Ticket No." value={ticket.ticketNo} mono />
          <InfoCell label="Holder Name" value={booking.holderName} />
          <InfoCell label="Category" value={ticket.category} badge={ticket.badge} />
          <InfoCell label="Block" value={`Block ${ticket.block}`} />
          <InfoCell label="Row" value={`Row ${ticket.row}`} />
          <InfoCell label="Seat" value={`Seat ${ticket.seat}`} />
          <InfoCell label="Price" value={`₱${ticket.price.toLocaleString()}`} highlight />
          <InfoCell label="Booking Ref" value={booking.ref} mono />
        </div>

        {/* Timestamp */}
        <div className="bg-gray-800/60 rounded-xl px-4 py-2.5 flex items-center justify-between">
          <span className="text-[10px] text-gray-500 uppercase tracking-widest">Purchased</span>
          <span className="text-gray-300 text-xs font-mono">{formatTs(booking.purchasedAt)}</span>
        </div>
      </div>

      {/* Tear line */}
      <TearLine />

      {/* Footer barcode-style */}
      <div className="px-5 py-3 flex items-center justify-between bg-gray-950/40">
        <span className="text-[9px] text-gray-700 uppercase tracking-widest">The Arena · Official Ticket</span>
        <span className="text-[9px] text-gray-700 font-mono">{ticket.ticketNo}</span>
      </div>
    </div>
  )
}

function TearLine() {
  return (
    <div className="flex items-center">
      <div className="w-4 h-4 rounded-full bg-gray-950 -ml-2 shrink-0" />
      <div className="flex-1 border-t-2 border-dashed border-gray-700" />
      <div className="w-4 h-4 rounded-full bg-gray-950 -mr-2 shrink-0" />
    </div>
  )
}

function InfoCell({ label, value, mono, highlight, badge }) {
  return (
    <div className="bg-gray-800/50 rounded-xl px-3 py-2">
      <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-0.5">{label}</p>
      {badge ? (
        <span className={`text-xs font-bold px-2 py-0.5 rounded-md border ${badge}`}>{value}</span>
      ) : (
        <p className={`text-sm font-bold truncate ${highlight ? 'text-green-400' : mono ? 'text-purple-300 font-mono' : 'text-white'}`}>
          {value}
        </p>
      )}
    </div>
  )
}
