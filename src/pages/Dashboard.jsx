import { events, isEventExpired } from '../data/events'
import EventCard from '../components/EventCard'

export default function Dashboard() {
  const upcoming = events.filter(e => !isEventExpired(e))
  const past     = events.filter(e =>  isEventExpired(e))

  return (
    <main className="bg-gray-950 min-h-screen">
      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-950 via-gray-950 to-gray-950 border-b border-gray-800">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #7c3aed 0%, transparent 60%), radial-gradient(circle at 80% 20%, #a855f7 0%, transparent 50%)' }}
        />
        <div className="relative max-w-6xl mx-auto px-6 py-16 text-center">
          <p className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-3">🎵 The Arena</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight">
            Live Events <span className="text-purple-400">Philippines</span>
          </h1>
          <p className="text-gray-400 mt-4 text-lg max-w-xl mx-auto">
            Grab your seats before they sell out. World-class artists, unforgettable nights.
          </p>
          <div className="flex justify-center gap-6 mt-8 text-sm text-gray-500">
            <span>🎤 {upcoming.length} Upcoming</span>
            <span>📍 Multiple Venues</span>
            <span>🎟️ Instant E-Tickets</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12 space-y-12">

        {/* Upcoming Events */}
        {upcoming.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-extrabold text-white">Upcoming Events</h2>
                <p className="text-gray-500 text-sm mt-0.5">{upcoming.length} show{upcoming.length !== 1 ? 's' : ''} available</p>
              </div>
              <span className="text-xs font-bold text-green-400 bg-green-950/50 border border-green-800/40 px-3 py-1 rounded-full">
                On Sale Now
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcoming.map(event => <EventCard key={event.id} event={event} />)}
            </div>
          </section>
        )}

        {/* Past Events */}
        {past.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-extrabold text-gray-500">Past Events</h2>
                <p className="text-gray-600 text-sm mt-0.5">{past.length} ended show{past.length !== 1 ? 's' : ''}</p>
              </div>
              <span className="text-xs font-bold text-gray-500 bg-gray-800 border border-gray-700 px-3 py-1 rounded-full">
                Event Ended
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {past.map(event => <EventCard key={event.id} event={event} />)}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
