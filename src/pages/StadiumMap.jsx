import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { events, preSoldSeats, isEventExpired } from '../data/events'
import { getVenueSections, getVenueCapacity } from '../data/venueConfig'
import SeatGrid, { getSectionSeats, getSectionKey, parseSeatId } from '../components/SeatGrid'
import { ArrowLeft, Calendar, MapPin, Users, Ticket as TicketIcon, CheckCircle2, AlertCircle } from 'lucide-react'

export default function StadiumMap() {
  const { id }       = useParams()
  const navigate     = useNavigate()
  const location     = useLocation()
  const [eventsList, setEventsList] = useState(() => JSON.parse(localStorage.getItem('ct_events') || '[]'))

  useEffect(() => {
    const handleSync = () => {
      setEventsList(JSON.parse(localStorage.getItem('ct_events') || '[]'))
    }
    window.addEventListener('storage', handleSync)
    return () => window.removeEventListener('storage', handleSync)
  }, [])

  const event        = eventsList.find(e => e.id === Number(id))

  const dateIndex  = location.state?.dateIndex ?? 0
  const stand      = location.state?.stand ?? 'upper'
  const chosenDate = event?.altDates?.[dateIndex] ?? { date: event?.date, venue: event?.venue }

  const sections = useMemo(() => getVenueSections(chosenDate.venue), [chosenDate.venue])
  const capacity  = getVenueCapacity(chosenDate.venue)

  const initialState = useMemo(() => {
    const isReset = localStorage.getItem(`ct_override_presold_${event?.id}`) === 'true'
    const sold = new Set(isReset ? [] : (preSoldSeats[event?.id] || []))
    const purchased = JSON.parse(localStorage.getItem(`ct_sold_${event?.id}`) || '[]')
    purchased.forEach(sid => sold.add(sid))
    const state = {}
    sections.forEach(section => {
      getSectionSeats(section).forEach(sid => {
        state[sid] = sold.has(sid) ? 'sold' : 'available'
      })
    })
    return state
  }, [event, sections])

  const [seatState, setSeatState] = useState(initialState)
  const [selected, setSelected]   = useState([])

  if (!event || isEventExpired(event) || event.isAvailable === false) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950 text-center px-4">
        <AlertCircle size={48} className="text-red-400 mb-4" />
        <p className="text-gray-400 mb-6 font-medium">Tickets for this concert are currently unavailable (concluded or sales suspended).</p>
        <button onClick={() => navigate('/')} className="bg-white text-black px-8 py-3 rounded-xl font-bold transition shadow-lg hover:bg-gray-200 flex items-center gap-2">
          <ArrowLeft size={18} /> Back to Events
        </button>
      </div>
    )
  }

  const toggleSeat = seatId => {
    const status = seatState[seatId]
    if (status === 'sold') return
    const next = status === 'selected' ? 'available' : 'selected'
    setSeatState(s => ({ ...s, [seatId]: next }))
    setSelected(sel =>
      next === 'selected' ? [...sel, seatId] : sel.filter(s => s !== seatId)
    )
  }

  const getPrice = seatId => {
    const base = event.price[getSectionKey(seatId)] || 0
    const multiplier = stand === 'upper' ? 0.5 : 1.0
    return Math.round(base * multiplier)
  }
  const totalPrice = selected.reduce((sum, sid) => sum + getPrice(sid), 0)

  const handleCheckout = () => {
    navigate('/checkout', { state: { event, selected, totalPrice, chosenDate, stand } })
  }

  return (
    <main className="bg-gray-950 min-h-screen relative">
      {/* Background Effect */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-indigo-900/10 via-purple-900/5 to-transparent pointer-events-none" />
      
      {/* Header */}
      <div className="bg-gray-950/80 backdrop-blur-xl border-b border-white/5 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-6 lg:py-8 relative">
          <button onClick={() => navigate(`/event/${event.id}`)} className="text-gray-400 hover:text-white text-sm mb-6 flex items-center gap-2 transition group font-medium">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Event Info
          </button>
          
          <h1 className="text-3xl lg:text-4xl font-black text-white tracking-tight mb-4">{event.title}</h1>
          
          <div className="flex flex-wrap items-center gap-4 lg:gap-6 text-sm text-gray-400 font-medium">
            <div className="flex items-center gap-2"><Calendar size={16} className="text-indigo-400" /> {chosenDate.date}</div>
            <div className="flex items-center gap-2"><MapPin size={16} className="text-purple-400" /> {chosenDate.venue}</div>
            <div className="flex items-center gap-2 text-white bg-white/10 px-3 py-1 rounded-full uppercase tracking-wider text-xs font-black"><Users size={14} /> {stand === 'upper' ? 'Upper Tier (50% Off)' : 'Lower Tier (Standard)'}</div>
            <div className="text-gray-500 text-xs">Capacity: ~{(capacity/1000).toFixed(1)}k</div>
          </div>
          
          <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-white/5">
            {sections.map(s => {
              const isVip = s.key === 'vip'
              const isGold = s.key === 'gold'
              
              let customLabel = ''
              if (isVip) {
                customLabel = stand === 'upper' ? 'VIP Upper Floor' : 'VIP Lower Floor'
              } else if (isGold) {
                customLabel = stand === 'upper' ? 'Lower Box Upper Tier' : 'Lower Box Lower Tier'
              } else {
                customLabel = stand === 'upper' ? 'Gen Ad Upper Tier' : 'Gen Ad Lower Tier'
              }

              const multiplier = stand === 'upper' ? 0.5 : 1.0
              const tierPrice = Math.round(event.price[s.key] * multiplier)
              
              return (
                <span key={s.key} className={`text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full border
                  ${isVip ? 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10' : 
                    isGold ? 'text-blue-400 border-blue-500/30 bg-blue-500/10' : 
                    'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'}`}
                >
                  {customLabel}: ₱{tierPrice.toLocaleString()}
                </span>
              )
            })}
          </div>
        </div>
      </div>

      {/* Arena Content */}
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 lg:p-8 shadow-2xl relative overflow-hidden">
          
          <div className="flex items-center justify-between mb-8 relative z-10">
            <h2 className="text-lg font-black text-white">Interactive Seat Map</h2>
            <div className="flex gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
              <span className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-indigo-500" /> Selected</span>
              <span className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-white/20" /> Available</span>
              <span className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-black border border-white/10" /> Sold Out</span>
            </div>
          </div>
          
          <div className="relative z-10">
            <SeatGrid
              seatState={seatState}
              onSeatClick={toggleSeat}
              stand={stand}
              sections={sections}
            />
          </div>
        </div>
      </div>

      {/* Fixed Checkout Bar */}
      <div className={`fixed bottom-0 left-0 right-0 z-50 transition-transform duration-500 ease-out ${selected.length > 0 ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="bg-gray-950/90 backdrop-blur-xl border-t border-white/10 shadow-[0_-20px_40px_rgba(0,0,0,0.5)]">
          <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-8 w-full sm:w-auto">
              <div className="text-center sm:text-left">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{selected.length} ticket{selected.length > 1 ? 's' : ''} selected</p>
                <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 tracking-tighter">
                  ₱{totalPrice.toLocaleString()}
                </p>
              </div>
              
              <div className="hidden md:flex flex-wrap gap-2 max-w-lg items-center h-full">
                {selected.slice(0, 4).map(sid => {
                  const sec = sections.find(s => sid.startsWith(s.key))
                  const p   = parseSeatId(sid)
                  const isVip = sec?.key === 'vip'
                  const isGold = sec?.key === 'gold'
                  
                  let customLabel = ''
                  if (isVip) {
                    customLabel = stand === 'upper' ? 'VIP Upper' : 'VIP Lower'
                  } else if (isGold) {
                    customLabel = stand === 'upper' ? 'L. Box Upper' : 'L. Box Lower'
                  } else {
                    customLabel = stand === 'upper' ? 'Gen Ad Upper' : 'Gen Ad Lower'
                  }

                  return (
                    <span key={sid} className={`text-[10px] px-3 py-1.5 rounded-lg border font-bold uppercase tracking-wider
                      ${isVip ? 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10' : 
                        isGold ? 'text-blue-400 border-blue-500/30 bg-blue-500/10' : 
                        'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'}`}
                    >
                      {customLabel} • Blk {p.blockNum} • R{p.row} • S{p.seat}
                    </span>
                  )
                })}
                {selected.length > 4 && (
                  <span className="text-xs font-bold text-gray-500 bg-white/5 px-3 py-1.5 rounded-lg">+{selected.length - 4} more</span>
                )}
              </div>
            </div>
            
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full sm:w-auto bg-white text-black hover:bg-gray-100 px-10 py-4 rounded-xl font-black text-lg transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] active:scale-[0.98] whitespace-nowrap flex items-center justify-center gap-2 group"
            >
              <CheckCircle2 size={20} className="group-hover:text-emerald-500 transition-colors" /> Checkout Now
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
