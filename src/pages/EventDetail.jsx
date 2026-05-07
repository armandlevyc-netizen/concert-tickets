import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { events, isEventExpired } from '../data/events'
import { SECTIONS } from '../components/SeatGrid'
import { getVenueCapacity } from '../data/venueConfig'
import { useAuth } from '../context/AuthContext'

export default function EventDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const event = events.find(e => e.id === Number(id))
  const [selectedDate, setSelectedDate] = useState(0)
  const [stand, setStand] = useState('upper')

  if (!event) return (
    <div className="text-center mt-20 text-gray-400">
      <p>Event not found.</p>
      <button onClick={() => navigate('/dashboard')} className="mt-3 text-purple-400 hover:underline text-sm">← Back</button>
    </div>
  )

  const expired = isEventExpired(event)
  const chosenDate = event.altDates[selectedDate]
  const isSoldOut = chosenDate.status === 'soldout'

  return (
    <main className="bg-gray-950 min-h-screen">

      {/* Hero */}
      <div className="relative h-72 sm:h-96 overflow-hidden">
        <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 max-w-5xl mx-auto px-6 pb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-400 hover:text-white text-sm mb-4 flex items-center gap-1 transition"
          >
            ← Back to Events
          </button>
          <span className="text-xs font-bold uppercase tracking-widest text-purple-400 bg-purple-950/60 border border-purple-700/40 px-2.5 py-1 rounded-full">
            {event.genre}
          </span>
          {expired && (
            <span className="ml-2 text-xs font-bold uppercase tracking-widest text-red-400 bg-red-950/60 border border-red-700/40 px-2.5 py-1 rounded-full">
              ⏰ Event Ended
            </span>
          )}
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 leading-tight">{event.title}</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left — main info */}
        <div className="lg:col-span-2 space-y-8">

          {/* About */}
          <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">About This Event</h2>
            <p className="text-gray-300 leading-relaxed">{event.description}</p>
          </section>

          {/* Highlights */}
          <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">What to Expect</h2>
            <ul className="space-y-2">
              {event.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-3 text-gray-300 text-sm">
                  <span className="text-purple-400 mt-0.5 shrink-0">✦</span>
                  {h}
                </li>
              ))}
            </ul>
          </section>

          {/* Event Details */}
          <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Event Details</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { icon: '🎤', label: 'Artist',       value: event.artist },
                { icon: '⏱️', label: 'Duration',     value: event.duration },
                { icon: '🎂', label: 'Age Limit',    value: event.ageLimit },
                { icon: '🎸', label: 'Opening Act',  value: event.openingAct },
                { icon: '🎵', label: 'Genre',        value: event.genre },
                { icon: '📍', label: 'Venue',        value: chosenDate.venue },
                { icon: '🏟️', label: 'Capacity',     value: `~${getVenueCapacity(chosenDate.venue).toLocaleString()} seats` },
              ].map(({ icon, label, value }) => (
                <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-3">
                  <p className="text-gray-600 text-[10px] uppercase tracking-widest">{icon} {label}</p>
                  <p className="text-white text-sm font-semibold mt-1">{value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Ticket Pricing */}
          <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Ticket Pricing</h2>
            <div className="grid grid-cols-3 gap-3">
              {SECTIONS.map(s => (
                <div key={s.key} className={`bg-gray-900 border rounded-xl px-4 py-4 text-center ${s.color}`}>
                  <span className={`text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${s.badge}`}>
                    {s.label}
                  </span>
                  <p className="text-white font-extrabold text-xl mt-2">₱{event.price[s.key].toLocaleString()}</p>
                  <p className="text-gray-600 text-[10px] mt-1">per seat</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right — date picker + CTA */}
        <div className="space-y-5">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 sticky top-20">
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4">Choose a Date</h2>

            {expired ? (
              /* ── EXPIRED STATE ── */
              <div className="mt-2 space-y-3">
                <div className="bg-red-950/40 border border-red-800/50 rounded-xl px-4 py-4 text-center">
                  <p className="text-2xl mb-1">⏰</p>
                  <p className="text-red-400 font-extrabold text-sm">This event has ended</p>
                  <p className="text-gray-500 text-xs mt-1">Ticket sales are no longer available</p>
                </div>
                <div className="space-y-1 text-sm text-gray-500">
                  {event.altDates.map((d, i) => (
                    <div key={i} className="flex justify-between px-1">
                      <span>{d.date}</span>
                      <span className="text-gray-700 text-xs uppercase tracking-widest">Ended</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* ── ACTIVE STATE ── */
              <>
                <div className="space-y-2">
                  {event.altDates.map((d, i) => (
                    <button
                      key={i}
                      onClick={() => d.status !== 'soldout' && setSelectedDate(i)}
                      disabled={d.status === 'soldout'}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition text-sm
                        ${i === selectedDate
                          ? 'border-purple-500 bg-purple-950/40 text-white'
                          : d.status === 'soldout'
                            ? 'border-gray-800 bg-gray-900/40 text-gray-600 cursor-not-allowed'
                            : 'border-gray-700 hover:border-gray-500 text-gray-300'
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{d.date}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{d.venue}</p>
                        </div>
                        {d.status === 'soldout' ? (
                          <span className="text-[10px] font-bold text-red-500 bg-red-950/50 border border-red-800/40 px-2 py-0.5 rounded-full shrink-0">SOLD OUT</span>
                        ) : i === selectedDate ? (
                          <span className="text-[10px] font-bold text-purple-300 bg-purple-950 border border-purple-700 px-2 py-0.5 rounded-full shrink-0">SELECTED</span>
                        ) : (
                          <span className="text-[10px] font-bold text-green-400 bg-green-950/50 border border-green-800/40 px-2 py-0.5 rounded-full shrink-0">AVAILABLE</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="border-t border-gray-800 mt-5 pt-5">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Choose a Stand</h2>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'upper', icon: '🏟️', label: 'Upper Stand', desc: 'Far from stage' },
                      { value: 'lower', icon: '🎯', label: 'Lower Stand', desc: 'Close to stage' },
                    ].map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setStand(opt.value)}
                        className={`text-left px-3 py-3 rounded-xl border transition
                          ${stand === opt.value
                            ? 'border-purple-500 bg-purple-950/40 text-white'
                            : 'border-gray-700 hover:border-gray-500 text-gray-400'
                          }`}
                      >
                        <p className="text-lg">{opt.icon}</p>
                        <p className="text-xs font-bold mt-1">{opt.label}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-800 mt-5 pt-4 space-y-1 text-sm text-gray-400">
                  <div className="flex justify-between">
                    <span>📅 Date</span>
                    <span className="text-white font-medium">{chosenDate.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>📍 Venue</span>
                    <span className="text-white font-medium text-right max-w-[160px]">{chosenDate.venue}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>⏱️ Duration</span>
                    <span className="text-white font-medium">{event.duration}</span>
                  </div>
                </div>

                <button
                  disabled={isSoldOut}
                  onClick={() => {
                    if (!user) {
                      navigate('/login', { state: { from: `/event/${event.id}/seats`, dateIndex: selectedDate, stand } })
                      return
                    }
                    navigate(`/event/${event.id}/seats`, { state: { dateIndex: selectedDate, stand } })
                  }}
                  className={`w-full mt-5 py-3 rounded-xl font-extrabold text-base transition active:scale-95
                    ${isSoldOut
                      ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                      : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/40'
                    }`}
                >
                  {isSoldOut ? 'Sold Out' : user ? 'Select Seats →' : '🔒 Sign In to Book'}
                </button>

                {!isSoldOut && !user && (
                  <p className="text-center text-gray-500 text-xs mt-3">
                    <button onClick={() => navigate('/signup')} className="text-purple-400 hover:underline">Create a free account</button> to buy tickets
                  </p>
                )}
                {!isSoldOut && user && (
                  <p className="text-center text-gray-600 text-xs mt-3">
                    From ₱{event.price.silver.toLocaleString()} · Free seat selection
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
