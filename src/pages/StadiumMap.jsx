import { useState, useMemo } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { events, preSoldSeats } from '../data/events'
import { getVenueSections, getVenueCapacity } from '../data/venueConfig'
import SeatGrid, { getSectionSeats, getSectionKey, parseSeatId, SECTIONS } from '../components/SeatGrid'

export default function StadiumMap() {
  const { id }       = useParams()
  const navigate     = useNavigate()
  const location     = useLocation()
  const event        = events.find(e => e.id === Number(id))

  const dateIndex  = location.state?.dateIndex ?? 0
  const stand      = location.state?.stand ?? 'upper'
  const chosenDate = event?.altDates?.[dateIndex] ?? { date: event?.date, venue: event?.venue }

  const sections = useMemo(() => getVenueSections(chosenDate.venue), [chosenDate.venue])
  const capacity  = getVenueCapacity(chosenDate.venue)

  const initialState = useMemo(() => {
    const sold = new Set(preSoldSeats[event?.id] || [])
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

  if (!event) return (
    <div className="text-center mt-20 text-gray-400">
      <p>Event not found.</p>
      <button onClick={() => navigate('/dashboard')} className="mt-3 text-purple-400 hover:underline text-sm">
        ← Back to Dashboard
      </button>
    </div>
  )

  const toggleSeat = seatId => {
    const status = seatState[seatId]
    if (status === 'sold') return
    const next = status === 'selected' ? 'available' : 'selected'
    setSeatState(s => ({ ...s, [seatId]: next }))
    setSelected(sel =>
      next === 'selected' ? [...sel, seatId] : sel.filter(s => s !== seatId)
    )
  }

  const getPrice   = seatId => event.price[getSectionKey(seatId)] || 0
  const totalPrice = selected.reduce((sum, sid) => sum + getPrice(sid), 0)

  const handleCheckout = () => {
    navigate('/checkout', { state: { event, selected, totalPrice, chosenDate } })
  }

  return (
    <main className="bg-gray-950 min-h-screen">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800">
        <div className="max-w-5xl mx-auto px-6 py-5">
          <button onClick={() => navigate(`/event/${event.id}`)} className="text-gray-500 hover:text-gray-300 text-sm mb-3 flex items-center gap-1 transition">
            ← Back to Event Info
          </button>
          <h1 className="text-2xl font-extrabold text-white">{event.title}</h1>
          <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-400">
            <span>📅 {chosenDate.date}</span>
            <span>📍 {chosenDate.venue}</span>
            <span className="text-purple-400 font-semibold">{stand === 'upper' ? '🏟️ Upper Stand' : '🎯 Lower Stand'}</span>
            <span className="text-gray-600">~{capacity.toLocaleString()} capacity</span>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {sections.map(s => (
              <span key={s.key} className={`text-xs font-semibold px-3 py-1 rounded-full border ${s.badge}`}>
                {s.label}: ₱{event.price[s.key].toLocaleString()}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Seat Map */}
      <div className="max-w-5xl mx-auto px-4 py-8 pb-32">
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
          <SeatGrid
            seatState={seatState}
            onSeatClick={toggleSeat}
            stand={stand}
            sections={sections}
          />
        </div>
      </div>

      {/* Fixed Checkout Bar */}
      {selected.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-[60] bg-gray-900 border-t-2 border-purple-600 shadow-2xl shadow-purple-900/60">
          <div className="max-w-5xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs text-gray-400">{selected.length} seat{selected.length > 1 ? 's' : ''} selected</p>
                <p className="text-2xl font-extrabold text-white">₱{totalPrice.toLocaleString()}</p>
              </div>
              <div className="hidden sm:flex flex-wrap gap-1.5 max-w-sm">
                {selected.slice(0, 3).map(sid => {
                  const sec = sections.find(s => sid.startsWith(s.key))
                  const p   = parseSeatId(sid)
                  return (
                    <span key={sid} className={`text-[10px] px-2 py-0.5 rounded-md border font-medium ${sec?.badge}`}>
                      {sec?.label} · {p.block} R{p.row} S{p.seat}
                    </span>
                  )
                })}
                {selected.length > 3 && (
                  <span className="text-[10px] text-gray-500 self-center">+{selected.length - 3} more</span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full sm:w-auto bg-purple-600 hover:bg-purple-500 px-10 py-3 rounded-xl font-extrabold text-base transition shadow-lg active:scale-95 whitespace-nowrap"
            >
              Proceed to Checkout →
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
