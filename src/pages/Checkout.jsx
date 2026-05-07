import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { SECTIONS } from '../components/SeatGrid'
import { CreditCard, Calendar, Lock, CheckCircle2, Loader2, ShieldCheck, Ticket } from 'lucide-react'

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
  return 'LUM-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase()
}

function genRef() {
  return 'TRX-' + Math.random().toString(36).substring(2, 10).toUpperCase()
}

function formatTs(iso) {
  return new Date(iso).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
}

export default function Checkout() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [form, setForm] = useState({ name: user?.name || '', card: '', expiry: '', cvv: '' })
  
  // Payment Flow States
  const [paymentState, setPaymentState] = useState('IDLE') // IDLE, PROCESSING, SUCCESS
  const [processingStep, setProcessingStep] = useState(0)
  const [booking, setBooking] = useState(null)

  if (!state) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950 text-center px-4">
      <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center mb-6 border border-white/5">
        <Ticket size={32} className="text-gray-500" />
      </div>
      <h2 className="text-2xl font-black text-white mb-2">No Order Found</h2>
      <p className="text-gray-400 mb-8 max-w-md">We couldn't find your selected seats. Please go back to the event page and try again.</p>
      <button onClick={() => navigate('/')} className="bg-white text-black px-8 py-3 rounded-xl font-bold transition hover:bg-gray-200">
        Return Home
      </button>
    </div>
  )

  const { event, selected, totalPrice, chosenDate, stand } = state
  const displayDate  = chosenDate?.date  ?? event.date
  const displayVenue = chosenDate?.venue ?? event.venue

  const processPayment = async (e) => {
    e.preventDefault()
    setPaymentState('PROCESSING')
    
    // Simulate DFD Processes
    const steps = [
      { delay: 800, text: "Validating Payment Details..." },       // Process 2.1
      { delay: 1000, text: "Submitting to Payment Gateway..." },    // Process 2.2
      { delay: 1200, text: "Authorizing Transaction..." },          // Process 2.3
      { delay: 800, text: "Logging Transaction & Updating Inventory..." }, // Process 2.4 & 3.0
      { delay: 600, text: "Generating E-Tickets..." },              // Process 4.0
    ]

    for (let i = 0; i < steps.length; i++) {
      setProcessingStep(i)
      await new Promise(r => setTimeout(r, steps[i].delay))
    }

    // Finalize
    const purchasedAt = new Date().toISOString()
    const ref = genRef()

    const tickets = selected.map(sid => {
      const p = parseSeat(sid)
      
      let customLabel = ''
      if (p.secKey === 'vip') {
        customLabel = stand === 'upper' ? 'VIP Upper Floor' : 'VIP Lower Floor'
      } else if (p.secKey === 'gold') {
        customLabel = stand === 'upper' ? 'Lower Box Upper Tier' : 'Lower Box Lower Tier'
      } else {
        customLabel = stand === 'upper' ? 'Gen Ad Upper Tier' : 'Gen Ad Lower Tier'
      }

      const multiplier = stand === 'upper' ? 0.5 : 1.0
      const actualPrice = Math.round((event.price[p.secKey] || 0) * multiplier)

      return {
        ticketNo:    genTicketNo(),
        seatId:      sid,
        category:    customLabel,
        block:       p.blockId,
        row:         p.row,
        seat:        p.seat,
        price:       actualPrice,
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

    const soldKey = `ct_sold_${event.id}`
    const existing = JSON.parse(localStorage.getItem(soldKey) || '[]')
    localStorage.setItem(soldKey, JSON.stringify([...new Set([...existing, ...selected])]))

    const bookingsKey = `ct_bookings_${user?.email}`
    const bookings = JSON.parse(localStorage.getItem(bookingsKey) || '[]')
    localStorage.setItem(bookingsKey, JSON.stringify([newBooking, ...bookings]))

    setBooking(newBooking)
    setPaymentState('SUCCESS')
  }

  if (paymentState === 'SUCCESS' && booking) return (
    <div className="min-h-screen bg-gray-950 px-4 py-12 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-gray-950 to-gray-950">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/10 mb-6 border border-emerald-500/20">
            <CheckCircle2 size={40} className="text-emerald-400" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Payment Successful</h1>
          <p className="text-gray-400 mt-2">Transaction Ref: <span className="text-indigo-400 font-mono font-bold tracking-wider">{booking.ref}</span></p>
        </div>

        <div className="space-y-6 mb-10">
          {booking.tickets.map((t, i) => (
            <TicketSlip key={t.ticketNo} ticket={t} booking={booking} index={i + 1} total={booking.tickets.length} />
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button onClick={() => navigate('/bookings')} className="flex-1 bg-white text-black hover:bg-gray-100 py-4 rounded-xl font-bold transition shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)]">
            View My Tickets
          </button>
          <button onClick={() => navigate('/')} className="flex-1 bg-white/5 hover:bg-white/10 text-white border border-white/5 py-4 rounded-xl font-bold transition">
            Browse More Events
          </button>
        </div>
      </div>
    </div>
  )

  if (paymentState === 'PROCESSING') return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-md bg-white/[0.02] border border-white/5 rounded-3xl p-8 backdrop-blur-md shadow-2xl relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-indigo-500/20 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="flex justify-center mb-8 relative z-10">
          <Loader2 size={48} className="text-indigo-400 animate-spin" />
        </div>
        
        <h2 className="text-2xl font-black text-white text-center mb-8 relative z-10">Processing Order</h2>
        
        <div className="space-y-5 relative z-10">
          {[
            "Validating Payment Details...",
            "Submitting to Payment Gateway...",
            "Authorizing Transaction...",
            "Logging Transaction & Updating Inventory...",
            "Generating E-Tickets..."
          ].map((text, idx) => {
            const isActive = idx === processingStep;
            const isDone = idx < processingStep;
            return (
              <div key={idx} className={`flex items-center gap-4 transition-all duration-500 ${isDone ? 'opacity-50' : isActive ? 'opacity-100 scale-105' : 'opacity-30'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${isDone ? 'bg-emerald-500 text-white' : isActive ? 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'bg-gray-800'}`}>
                  {isDone ? <CheckCircle2 size={14} /> : <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-white animate-pulse' : 'bg-gray-500'}`} />}
                </div>
                <span className={`text-sm font-medium ${isActive ? 'text-indigo-200' : 'text-gray-400'}`}>{text}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )

  return (
    <main className="bg-gray-950 min-h-screen pb-20 relative">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-900/20 to-transparent pointer-events-none" />
      
      <div className="max-w-4xl mx-auto px-4 py-12 relative z-10">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white text-sm mb-8 flex items-center gap-2 transition font-medium">
          ← Back to Seat Selection
        </button>
        
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-black text-white tracking-tight">Checkout</h1>
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold bg-emerald-400/10 px-3 py-1.5 rounded-lg border border-emerald-400/20">
            <ShieldCheck size={16} /> Secure Session
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 md:p-8 backdrop-blur-md">
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">Payment Method</h2>
              
              <form onSubmit={processPayment} className="space-y-5" id="checkout-form">
                <div>
                  <label className="text-sm font-medium text-gray-300 mb-2 block">Cardholder Name</label>
                  <div className="relative">
                    <input
                      type="text" required
                      value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="Juan dela Cruz"
                      className="w-full bg-gray-900/50 border border-white/10 rounded-xl pl-4 pr-10 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-300 mb-2 block">Card Number</label>
                  <div className="relative">
                    <input
                      type="text" required
                      value={form.card} onChange={e => setForm(f => ({ ...f, card: e.target.value }))}
                      placeholder="0000 0000 0000 0000"
                      className="w-full bg-gray-900/50 border border-white/10 rounded-xl pl-4 pr-12 py-3.5 text-white font-mono placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition tracking-widest"
                    />
                    <CreditCard size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-medium text-gray-300 mb-2 block">Expiry Date</label>
                    <div className="relative">
                      <input
                        type="text" required
                        value={form.expiry} onChange={e => setForm(f => ({ ...f, expiry: e.target.value }))}
                        placeholder="MM/YY"
                        className="w-full bg-gray-900/50 border border-white/10 rounded-xl pl-4 pr-10 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition font-medium"
                      />
                      <Calendar size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-300 mb-2 block">CVC / CVV</label>
                    <div className="relative">
                      <input
                        type="password" required maxLength={4}
                        value={form.cvv} onChange={e => setForm(f => ({ ...f, cvv: e.target.value }))}
                        placeholder="•••"
                        className="w-full bg-gray-900/50 border border-white/10 rounded-xl pl-4 pr-10 py-3.5 text-white font-mono placeholder-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition tracking-widest"
                      />
                      <Lock size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Summary Section */}
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-b from-indigo-900/20 to-gray-900/40 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl sticky top-24">
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">Order Summary</h2>
              
              <div className="flex gap-4 mb-6">
                <img src={event.image} alt="" className="w-20 h-20 rounded-xl object-cover shadow-lg border border-white/5" />
                <div>
                  <p className="text-white font-black leading-tight line-clamp-2">{event.title}</p>
                  <p className="text-gray-400 text-xs mt-1.5 font-medium">{displayDate}</p>
                  <p className="text-gray-400 text-xs mt-0.5 truncate">{displayVenue}</p>
                </div>
              </div>

              <div className="space-y-3 mb-6 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {selected.map(sid => {
                  const p = parseSeat(sid)
                  const multiplier = stand === 'upper' ? 0.5 : 1.0
                  const ticketPrice = Math.round((event.price[p.secKey] || 0) * multiplier)
                  return (
                    <div key={sid} className="flex justify-between items-start text-sm bg-black/20 p-3 rounded-xl border border-white/5">
                      <div>
                        <span className="text-gray-200 font-bold block">{p.label}</span>
                        <span className="text-gray-500 text-xs mt-0.5 block">Block {p.blockId} · Row {p.row} · Seat {p.seat}</span>
                      </div>
                      <span className="text-white font-bold tracking-tight">₱{ticketPrice.toLocaleString()}</span>
                    </div>
                  )
                })}
              </div>

              <div className="border-t border-white/10 pt-5 mb-6">
                <div className="flex justify-between items-center mb-2 text-sm text-gray-400">
                  <span>Subtotal</span>
                  <span>₱{totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center mb-4 text-sm text-gray-400">
                  <span>Service Fee</span>
                  <span>₱0</span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="font-bold text-gray-300">Total</span>
                  <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 tracking-tighter">
                    ₱{totalPrice.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                form="checkout-form"
                className="w-full bg-white text-black hover:bg-gray-100 py-4 rounded-xl font-black text-lg transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)] active:scale-[0.98] flex justify-center items-center gap-2 group"
              >
                Pay Now <Lock size={16} className="text-gray-600 group-hover:text-black transition" />
              </button>
              
              <p className="text-center text-xs text-gray-500 mt-4">
                By clicking Pay Now, you agree to our Terms of Service.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

function TicketSlip({ ticket, booking, index, total }) {
  return (
    <div className="relative bg-gray-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row group transition-transform hover:-translate-y-1">
      {/* Decorative Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none" />

      {/* Main Info */}
      <div className="p-6 md:p-8 flex-1 relative z-10">
        <div className="flex items-start justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-bold text-gray-300 uppercase tracking-widest mb-3">
              <Ticket size={12} className="text-indigo-400" />
              The Arena E-Ticket
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white leading-tight mb-2">{booking.eventTitle}</h2>
            <p className="text-gray-400 text-sm font-medium">{booking.eventDate} • {booking.eventVenue}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-5 border-t border-b border-white/5 py-5">
          <InfoCell label="Category" value={ticket.category} highlight />
          <InfoCell label="Block" value={ticket.block} />
          <InfoCell label="Row" value={ticket.row} />
          <InfoCell label="Seat" value={ticket.seat} />
          <InfoCell label="Price" value={`₱${ticket.price.toLocaleString()}`} />
          <InfoCell label="Ticket No." value={ticket.ticketNo} colSpan={2} mono />
        </div>
      </div>

      {/* Perforation Line - Hidden on small, visible on md+ */}
      <div className="hidden md:flex flex-col items-center justify-between w-6 relative z-10">
        <div className="w-6 h-6 rounded-full bg-gray-950 -mt-3 absolute top-0" />
        <div className="h-full border-l-2 border-dashed border-white/10 w-px" />
        <div className="w-6 h-6 rounded-full bg-gray-950 -mb-3 absolute bottom-0" />
      </div>
      
      {/* Perforation Line - Visible on small, hidden on md+ */}
      <div className="flex md:hidden items-center justify-between h-6 relative z-10 w-full px-6">
        <div className="w-6 h-6 rounded-full bg-gray-950 -ml-3 absolute left-0" />
        <div className="w-full border-t-2 border-dashed border-white/10 h-px" />
        <div className="w-6 h-6 rounded-full bg-gray-950 -mr-3 absolute right-0" />
      </div>

      {/* Stub */}
      <div className="p-6 md:p-8 md:w-64 bg-black/40 flex flex-col justify-between items-center text-center relative z-10 border-t md:border-t-0 md:border-l border-white/5">
        <div>
          <p className="text-gray-400 text-[10px] uppercase tracking-widest font-black mb-1">Admit One</p>
          <p className="text-white font-black text-lg">{ticket.category}</p>
          <p className="text-indigo-400 font-mono text-sm mt-1">{ticket.seatId}</p>
        </div>
        
        <div className="my-6 p-3 bg-white rounded-xl shadow-lg inline-block">
          {/* Simulated QR Code using simple shapes to avoid external libs */}
          <div className="grid grid-cols-5 grid-rows-5 gap-1 w-24 h-24">
            {Array.from({length: 25}).map((_, i) => (
              <div key={i} className={`rounded-sm ${Math.random() > 0.4 ? 'bg-black' : 'bg-transparent'}`} />
            ))}
          </div>
        </div>

        <div>
          <p className="text-gray-500 text-[10px] font-mono mb-1">{booking.ref}</p>
          <p className="text-gray-600 text-[10px] font-mono">{formatTs(booking.purchasedAt)}</p>
        </div>
      </div>
    </div>
  )
}

function InfoCell({ label, value, colSpan, mono, highlight }) {
  const colSpanClass = colSpan === 2 ? 'col-span-2' : colSpan === 3 ? 'col-span-3' : colSpan === 4 ? 'col-span-4' : ''
  return (
    <div className={`${colSpanClass} text-left`}>
      <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black mb-1">{label}</p>
      <p className={`font-black ${highlight ? 'text-indigo-400 text-sm md:text-base' : mono ? 'text-gray-200 font-mono text-[10px] md:text-xs break-all' : 'text-white text-xs md:text-sm'}`}>
        {value}
      </p>
    </div>
  )
}
