import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Ticket, Calendar, MapPin, CreditCard, ChevronDown, ChevronUp, Music, ListOrdered } from 'lucide-react'

function formatTs(iso) {
  return new Date(iso).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function TearLine() {
  return (
    <div className="flex items-center -mx-px">
      <div className="w-5 h-5 rounded-full bg-gray-950 -ml-2.5 shrink-0" />
      <div className="flex-1 border-t-2 border-dashed border-white/10" />
      <div className="w-5 h-5 rounded-full bg-gray-950 -mr-2.5 shrink-0" />
    </div>
  )
}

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
          className="bg-gray-400 rounded-sm"
          style={{ width: bar.w * 2, height: `${60 + (bar.w * 10)}%` }}
        />
      ))}
    </div>
  )
}

function TicketSlip({ ticket, booking, index, total }) {
  const isRefunded = booking.status === 'refunded'

  // Dynamic reschedule check
  const eventsList = JSON.parse(localStorage.getItem('ct_events') || '[]')
  const currentEvent = eventsList.find(e => e.id === booking.eventId)
  const isRescheduled = currentEvent && currentEvent.date !== booking.eventDate

  const categoryColors = {
    VIP:         { bg: 'from-amber-500/20 to-yellow-500/20', border: 'border-yellow-500/30', text: 'text-yellow-400', dot: 'bg-yellow-400' },
    'Lower Box': { bg: 'from-blue-500/10 to-blue-500/5', border: 'border-blue-500/20', text: 'text-blue-400', dot: 'bg-blue-300' },
    'Gen Ad':    { bg: 'from-emerald-500/10 to-transparent', border: 'border-emerald-500/20', text: 'text-emerald-400', dot: 'bg-emerald-500' },
  }
  const cat = categoryColors[ticket.category] || categoryColors['Gen Ad']

  return (
    <div className={`bg-gray-900/50 border ${isRefunded ? 'border-red-500/30' : isRescheduled ? 'border-amber-500/30' : cat.border} rounded-2xl overflow-hidden shadow-xl backdrop-blur-md relative ${isRefunded ? 'opacity-80' : ''}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 pointer-events-none" />

      {/* Header strip */}
      <div className={`bg-gradient-to-r ${isRefunded ? 'from-red-500/20 to-red-500/5' : isRescheduled ? 'from-amber-500/20 to-amber-500/5' : cat.bg} px-5 py-3 flex items-center justify-between border-b ${isRefunded ? 'border-red-500/20' : isRescheduled ? 'border-amber-500/20' : cat.border} relative z-10`}>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isRefunded ? 'bg-red-500' : isRescheduled ? 'bg-amber-400 animate-pulse' : cat.dot} ${isRefunded ? '' : 'animate-pulse'}`} />
          <span className="text-white font-black text-sm tracking-widest uppercase">
            {isRefunded ? 'CANCELLED & REFUNDED' : isRescheduled ? 'RESCHEDULED SHOW' : 'THE ARENA'}
          </span>
        </div>
        <span className={`text-xs font-mono font-bold ${isRefunded ? 'text-red-400' : isRescheduled ? 'text-amber-400' : cat.text}`}>
          {isRefunded ? 'VOID' : isRescheduled ? 'RESCHEDULED' : `${index} / ${total}`}
        </span>
      </div>

      {/* Main body */}
      <div className="px-5 pt-5 pb-3 relative z-10">
        <div className="mb-5">
          <p className="text-white font-black text-xl leading-tight mb-2">{booking.eventTitle}</p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-2 text-xs text-gray-400 font-medium">
            {isRescheduled ? (
              <span className="flex items-center gap-1.5 text-amber-400 font-bold bg-amber-400/10 border border-amber-400/20 px-2.5 py-1 rounded-lg">
                <Calendar size={14} /> NEW DATE: {currentEvent.date} (Was: {booking.eventDate})
              </span>
            ) : (
              <span className="flex items-center gap-1.5"><Calendar size={14} className="text-indigo-400" /> {booking.eventDate}</span>
            )}
            <span className="flex items-center gap-1.5"><MapPin size={14} className="text-purple-400" /> {booking.eventVenue}</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-x-4 gap-y-5 border-t border-b border-white/5 py-4">
          <div className="text-left flex flex-col justify-center">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black mb-1">Category</p>
            <span className={`text-xs sm:text-sm font-black ${cat.text} leading-tight block`}>{ticket.category}</span>
          </div>
          <div className="text-left flex flex-col justify-center">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black mb-1">Block</p>
            <p className="text-sm font-black text-white">{ticket.block}</p>
          </div>
          <div className="text-left flex flex-col justify-center">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black mb-1">Row</p>
            <p className="text-sm font-black text-white">{ticket.row}</p>
          </div>

          <div className="text-left flex flex-col justify-center">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black mb-1">Seat</p>
            <p className="text-sm font-black text-white">{ticket.seat}</p>
          </div>
          <div className="text-left flex flex-col justify-center">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black mb-1">Price</p>
            <p className="text-sm font-black text-indigo-400">₱{ticket.price.toLocaleString()}</p>
          </div>
          <div className="text-left flex flex-col justify-center">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black mb-1">Holder</p>
            <p className="text-xs font-bold text-white truncate max-w-full">{booking.holderName || '—'}</p>
          </div>
        </div>
      </div>

      <TearLine />

      {/* Bottom stub */}
      <div className="px-5 py-4 flex items-center justify-between gap-4 relative z-10">
        <div className="flex-1 min-w-0">
          <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold mb-0.5">Ticket No.</p>
          <p className="text-xs sm:text-sm text-indigo-300 font-mono font-bold tracking-wider">{ticket.ticketNo}</p>
          <p className="text-[9px] text-gray-500 uppercase tracking-widest font-bold mt-2 mb-0.5">Booking Ref</p>
          <p className="text-xs text-gray-400 font-mono">{booking.ref}</p>
          <p className="text-[9px] text-gray-600 mt-2 font-mono">{formatTs(booking.purchasedAt)}</p>
        </div>
        <div className={`shrink-0 flex flex-col items-center gap-1.5 p-2 bg-white/5 rounded-lg border border-white/10 ${isRefunded ? 'opacity-20 blur-[0.2px]' : ''}`}>
          <Barcode value={ticket.ticketNo} />
          <p className="text-[8px] text-gray-400 font-mono tracking-widest">{ticket.ticketNo.slice(-8)}</p>
        </div>
      </div>
    </div>
  )
}

function BookingGroup({ booking }) {
  const [open, setOpen] = useState(false)
  const ticketCount = booking.tickets?.length ?? 0

  const eventsList = JSON.parse(localStorage.getItem('ct_events') || '[]')
  const currentEvent = eventsList.find(e => e.id === booking.eventId)
  const isRescheduled = currentEvent && currentEvent.date !== booking.eventDate

  return (
    <div className="rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-white/[0.02] backdrop-blur-sm transition-all hover:border-white/20">

      {/* Booking summary card */}
      <div className="flex flex-col sm:flex-row gap-0">
        {/* Event image */}
        <div
          className="h-32 sm:h-auto sm:w-40 shrink-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${booking.eventImage})` }}
        />
        {/* Info */}
        <div className="flex-1 p-6 min-w-0">
          <p className="text-white font-black text-lg leading-snug truncate mb-2">{booking.eventTitle}</p>
          <div className="flex flex-col gap-1.5 text-sm text-gray-400 font-medium">
            {isRescheduled ? (
              <span className="flex items-center gap-2 text-amber-400 font-bold"><Calendar size={14} /> NEW DATE: {currentEvent.date} (Was: {booking.eventDate})</span>
            ) : (
              <span className="flex items-center gap-2"><Calendar size={14} className="text-indigo-400" /> {booking.eventDate}</span>
            )}
            <span className="flex items-center gap-2"><MapPin size={14} className="text-purple-400" /> {booking.eventVenue}</span>
          </div>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5 gap-2">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 font-black text-lg">₱{booking.totalPrice.toLocaleString()}</span>
            {booking.status === 'refunded' ? (
              <span className="text-[10px] font-black text-red-400 bg-red-400/10 border border-red-400/20 px-3 py-1.5 rounded-xl uppercase tracking-wider">Cancelled & Refunded</span>
            ) : isRescheduled ? (
              <span className="text-[10px] font-black text-amber-400 bg-amber-400/10 border border-amber-400/20 px-3 py-1.5 rounded-xl uppercase tracking-wider">Rescheduled</span>
            ) : (
              <span className="text-xs text-gray-500 font-mono bg-black/30 px-2 py-1 rounded-md border border-white/5">{booking.ref}</span>
            )}
          </div>
        </div>
      </div>

      <TearLine />

      {/* Toggle row */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full bg-black/20 px-6 py-4 flex items-center justify-between hover:bg-black/40 transition-colors group"
      >
        <div className="flex items-center gap-3 text-sm">
          <Ticket size={18} className="text-indigo-400" />
          <span className="text-white font-bold">{ticketCount} Ticket{ticketCount !== 1 ? 's' : ''}</span>
          {booking.holderName && (
            <span className="text-gray-500 text-xs hidden sm:inline">· {booking.holderName}</span>
          )}
        </div>
        <div className={`w-8 h-8 rounded-full border border-white/10 flex items-center justify-center transition-transform bg-white/5 group-hover:bg-white/10 ${open ? 'rotate-180' : ''}`}>
          <ChevronDown size={14} className="text-gray-400" />
        </div>
      </button>

      {/* Expanded tickets */}
      {open && (
        <div className="bg-black/40 px-4 sm:px-6 pb-6 pt-4 space-y-6 border-t border-white/5">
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
            <p className="text-sm text-gray-500 font-medium text-center py-6">Ticket details unavailable for this booking.</p>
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
    <main className="bg-gray-950 min-h-screen pb-20 relative">
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-900/20 to-transparent pointer-events-none" />

      <div className="max-w-3xl mx-auto px-4 py-12 relative z-10">

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 gap-6">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight">My Tickets</h1>
            <p className="text-gray-400 font-medium mt-2 flex items-center gap-2">
              <span className="bg-white/10 px-2 py-0.5 rounded text-xs">{bookings.length} Booking{bookings.length !== 1 ? 's' : ''}</span>
              <span className="bg-white/10 px-2 py-0.5 rounded text-xs">{totalTickets} Ticket{totalTickets !== 1 ? 's' : ''}</span>
            </p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="text-sm bg-white text-black hover:bg-gray-100 px-6 py-3 rounded-xl font-bold transition shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)]"
          >
            Browse Events
          </button>
        </div>

        {/* Stats bar */}
        {bookings.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-10">
            {[
              { label: 'Bookings',  value: bookings.length,  icon: ListOrdered, color: 'text-indigo-400' },
              { label: 'Tickets',   value: totalTickets,     icon: Ticket, color: 'text-purple-400' },
              { label: 'Total Spent', value: `₱${(bookings.reduce((s,b) => s + b.totalPrice, 0)/1000).toFixed(1)}k`, icon: CreditCard, color: 'text-pink-400' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 text-center backdrop-blur-sm transition-transform hover:-translate-y-1">
                <div className="flex justify-center mb-3">
                  <div className={`p-2 rounded-xl bg-white/5 ${color}`}>
                    <Icon size={20} />
                  </div>
                </div>
                <p className="text-white font-black text-xl mb-1">{value}</p>
                <p className="text-gray-500 text-[10px] uppercase tracking-widest font-bold">{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Bookings list */}
        {bookings.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-white/10 rounded-3xl bg-white/[0.01]">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                <Ticket size={32} className="text-gray-500" />
              </div>
            </div>
            <p className="text-white font-black text-2xl mb-2">No tickets yet</p>
            <p className="text-gray-400 font-medium mb-8 max-w-sm mx-auto">You haven't purchased any tickets. Discover amazing live events and secure your spot today.</p>
            <button
              onClick={() => navigate('/')}
              className="bg-white text-black px-8 py-3.5 rounded-xl font-bold transition hover:bg-gray-200 shadow-xl"
            >
              Explore Events
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {bookings.map(booking => (
              <BookingGroup key={booking.ref} booking={booking} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
