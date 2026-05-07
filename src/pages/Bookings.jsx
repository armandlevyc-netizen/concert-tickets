import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function formatTs(iso) {
  return new Date(iso).toLocaleString('en-PH', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function TearLine() {
  return (
    <div className="flex items-center -mx-px">
      <div className="w-5 h-5 rounded-full bg-gray-950 -ml-2.5 shrink-0" />
      <div className="flex-1 border-t-2 border-dashed border-gray-700/60" />
      <div className="w-5 h-5 rounded-full bg-gray-950 -mr-2.5 shrink-0" />
    </div>
  )
}

// Fake barcode made of random-width bars
function Barcode({ value }) {
  const bars = value.split('').map((ch, i) => ({
    w: (ch.charCodeAt(0) % 3) + 1,
    key: i,
  }))
  return (
    <div className="flex items-end gap-px h-8">
      {bars.map(bar => (
        <div
          key={bar.key}
          className="bg-gray-500 rounded-sm"
          style={{ width: bar.w * 2, height: `${60 + (bar.w * 10)}%` }}
        />
      ))}
    </div>
  )
}

function TicketSlip({ ticket, booking, index, total }) {
  const categoryColors = {
    VIP:    { bg: 'from-yellow-900/60 to-yellow-950/80', border: 'border-yellow-700/50', text: 'text-yellow-300', dot: 'bg-yellow-400' },
    Gold:   { bg: 'from-amber-900/60 to-amber-950/80',  border: 'border-amber-700/50',  text: 'text-amber-300',  dot: 'bg-amber-400'  },
    Silver: { bg: 'from-slate-800/60 to-slate-900/80',  border: 'border-slate-600/50',  text: 'text-slate-300',  dot: 'bg-slate-400'  },
  }
  const cat = categoryColors[ticket.category] || categoryColors.Silver

  return (
    <div className={`bg-gray-900 border ${cat.border} rounded-2xl overflow-hidden shadow-xl`}>

      {/* Header strip */}
      <div className={`bg-gradient-to-r ${cat.bg} px-5 py-3 flex items-center justify-between border-b ${cat.border}`}>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${cat.dot}`} />
          <span className="text-white font-extrabold text-sm tracking-wide">🎵 The Arena</span>
        </div>
        <span className={`text-xs font-mono ${cat.text}`}>
          {index} / {total}
        </span>
      </div>

      {/* Main body */}
      <div className="px-5 pt-4 pb-2">
        {/* Event title + date */}
        <div className="mb-4">
          <p className="text-white font-extrabold text-lg leading-tight">{booking.eventTitle}</p>
          <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-gray-400">
            <span>📅 {booking.eventDate}</span>
            <span>📍 {booking.eventVenue}</span>
          </div>
        </div>

        {/* Seat info — big and clear */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className={`bg-gray-800/60 border ${cat.border} rounded-xl px-3 py-2.5 text-center`}>
            <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Category</p>
            <span className={`text-sm font-extrabold ${cat.text}`}>{ticket.category}</span>
          </div>
          <div className="bg-gray-800/60 border border-gray-700/50 rounded-xl px-3 py-2.5 text-center">
            <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Block</p>
            <p className="text-sm font-extrabold text-white">Block {ticket.block}</p>
          </div>
          <div className="bg-gray-800/60 border border-gray-700/50 rounded-xl px-3 py-2.5 text-center">
            <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Row</p>
            <p className="text-sm font-extrabold text-white">Row {ticket.row}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="bg-gray-800/60 border border-gray-700/50 rounded-xl px-3 py-2.5 text-center">
            <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Seat</p>
            <p className="text-sm font-extrabold text-white">Seat {ticket.seat}</p>
          </div>
          <div className="bg-gray-800/60 border border-gray-700/50 rounded-xl px-3 py-2.5 text-center">
            <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Price</p>
            <p className="text-sm font-extrabold text-green-400">₱{ticket.price.toLocaleString()}</p>
          </div>
          <div className="bg-gray-800/60 border border-gray-700/50 rounded-xl px-3 py-2.5 text-center">
            <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Holder</p>
            <p className="text-xs font-bold text-white truncate">{booking.holderName || '—'}</p>
          </div>
        </div>
      </div>

      <TearLine />

      {/* Bottom stub */}
      <div className="px-5 py-3 flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-[9px] text-gray-600 uppercase tracking-widest mb-0.5">Ticket No.</p>
          <p className="text-xs text-purple-300 font-mono font-bold truncate">{ticket.ticketNo}</p>
          <p className="text-[9px] text-gray-600 uppercase tracking-widest mt-1.5 mb-0.5">Booking Ref</p>
          <p className="text-xs text-gray-400 font-mono">{booking.ref}</p>
          <p className="text-[9px] text-gray-700 mt-1.5">{formatTs(booking.purchasedAt)}</p>
        </div>
        <div className="shrink-0 flex flex-col items-center gap-1">
          <Barcode value={ticket.ticketNo} />
          <p className="text-[8px] text-gray-700 font-mono">{ticket.ticketNo.slice(-8)}</p>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-2 bg-gray-950/30 border-t border-gray-800/50 flex items-center justify-between">
        <span className="text-[9px] text-gray-700 uppercase tracking-widest">The Arena · Official Ticket</span>
        <span className={`text-[9px] font-bold uppercase tracking-widest ${cat.text}`}>{ticket.category}</span>
      </div>
    </div>
  )
}

function BookingGroup({ booking }) {
  const [open, setOpen] = useState(false)
  const ticketCount = booking.tickets?.length ?? 0

  return (
    <div className="rounded-2xl overflow-hidden border border-gray-800 shadow-lg">

      {/* Booking summary card */}
      <div className="bg-gray-900 flex gap-0">
        {/* Event image */}
        <div
          className="w-28 shrink-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${booking.eventImage})` }}
        />
        {/* Info */}
        <div className="flex-1 px-5 py-4 min-w-0">
          <p className="text-white font-extrabold text-sm leading-snug truncate">{booking.eventTitle}</p>
          <p className="text-gray-400 text-xs mt-1">📅 {booking.eventDate}</p>
          <p className="text-gray-400 text-xs">📍 {booking.eventVenue}</p>
          <div className="flex items-center justify-between mt-3 gap-2">
            <span className="text-green-400 font-extrabold text-sm">₱{booking.totalPrice.toLocaleString()}</span>
            <span className="text-[10px] text-gray-600 font-mono shrink-0">{booking.ref}</span>
          </div>
        </div>
      </div>

      <TearLine />

      {/* Toggle row */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full bg-gray-900 px-5 py-3 flex items-center justify-between hover:bg-gray-800/60 transition"
      >
        <div className="flex items-center gap-2 text-sm">
          <span className="text-purple-400 text-base">🎟️</span>
          <span className="text-white font-semibold">{ticketCount} Ticket{ticketCount !== 1 ? 's' : ''}</span>
          {booking.holderName && (
            <span className="text-gray-500 text-xs">· {booking.holderName}</span>
          )}
        </div>
        <div className={`w-6 h-6 rounded-full border border-gray-700 flex items-center justify-center transition-transform ${open ? 'rotate-180' : ''}`}>
          <span className="text-gray-400 text-xs">▼</span>
        </div>
      </button>

      {/* Expanded tickets */}
      {open && (
        <div className="bg-gray-950/40 px-4 pb-4 pt-3 space-y-4 border-t border-gray-800">
          {booking.tickets?.map((t, i) => (
            <TicketSlip
              key={t.ticketNo}
              ticket={t}
              booking={booking}
              index={i + 1}
              total={booking.tickets.length}
            />
          ))}
          {!booking.tickets && (
            <p className="text-xs text-gray-600 text-center py-4">Ticket details unavailable for this booking.</p>
          )}
        </div>
      )}
    </div>
  )
}

export default function Bookings() {
  const { user }   = useAuth()
  const navigate   = useNavigate()
  const bookings   = JSON.parse(localStorage.getItem(`ct_bookings_${user?.email}`) || '[]')
  const totalTickets = bookings.reduce((s, b) => s + (b.tickets?.length ?? 0), 0)

  return (
    <main className="bg-gray-950 min-h-screen">
      <div className="max-w-2xl mx-auto px-4 py-10">

        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-extrabold text-white">My Tickets</h1>
            <p className="text-gray-500 text-sm mt-1">
              {bookings.length} booking{bookings.length !== 1 ? 's' : ''} &nbsp;·&nbsp; {totalTickets} ticket{totalTickets !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm bg-gray-800 hover:bg-gray-700 border border-gray-700 px-4 py-2 rounded-xl transition"
          >
            Browse Events
          </button>
        </div>

        {/* Stats bar */}
        {bookings.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              { label: 'Bookings',  value: bookings.length,  icon: '📋' },
              { label: 'Tickets',   value: totalTickets,     icon: '🎟️' },
              { label: 'Total Spent', value: `₱${bookings.reduce((s,b) => s + b.totalPrice, 0).toLocaleString()}`, icon: '💳' },
            ].map(({ label, value, icon }) => (
              <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-center">
                <p className="text-lg">{icon}</p>
                <p className="text-white font-extrabold text-lg mt-1">{value}</p>
                <p className="text-gray-600 text-[10px] uppercase tracking-widest mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Bookings list */}
        {bookings.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-gray-800 rounded-2xl">
            <div className="text-6xl mb-4">🎟️</div>
            <p className="text-gray-400 font-semibold text-lg">No tickets yet</p>
            <p className="text-gray-600 text-sm mt-1">Buy tickets to see them here</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="mt-6 bg-purple-600 hover:bg-purple-500 px-6 py-2.5 rounded-xl font-bold transition text-sm"
            >
              Browse Events
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map(booking => (
              <BookingGroup key={booking.ref} booking={booking} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
