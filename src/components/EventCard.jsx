import { useNavigate } from 'react-router-dom'
import { isEventExpired } from '../data/events'

export default function EventCard({ event }) {
  const navigate = useNavigate()
  const expired = isEventExpired(event)

  return (
    <div className={`bg-gray-900 rounded-2xl overflow-hidden border transition-all duration-300 flex flex-col
      ${expired
        ? 'border-gray-800 opacity-60 grayscale'
        : 'border-gray-800 hover:border-purple-600/60 group'
      }`}
    >
      {/* Image */}
      <div className="relative overflow-hidden h-48">
        <img
          src={event.image}
          alt={event.title}
          className={`w-full h-full object-cover transition-transform duration-500 ${!expired && 'group-hover:scale-105'}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent" />

        {/* Genre badge */}
        <span className="absolute top-3 left-3 bg-purple-600/90 text-white text-xs font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm">
          {event.genre}
        </span>

        {/* Expired overlay badge */}
        {expired && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="bg-black/70 text-gray-300 text-sm font-extrabold uppercase tracking-widest px-5 py-2 rounded-full border border-gray-600">
              Event Ended
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-lg text-white leading-snug">{event.title}</h3>
        <div className="mt-2 space-y-1">
          <p className="text-gray-400 text-sm flex items-center gap-1.5">
            <span>📅</span> {event.date}
          </p>
          <p className="text-gray-400 text-sm flex items-center gap-1.5">
            <span>📍</span> {event.venue}
          </p>
        </div>

        {/* Price tiers */}
        <div className="flex gap-2 mt-4">
          {[
            { label: 'Silver', key: 'silver', color: 'text-slate-300 bg-slate-800' },
            { label: 'Gold',   key: 'gold',   color: 'text-amber-400 bg-amber-950' },
            { label: 'VIP',    key: 'vip',    color: 'text-yellow-300 bg-yellow-950' },
          ].map(({ label, key, color }) => (
            <span key={key} className={`text-xs font-semibold px-2 py-1 rounded-lg ${color}`}>
              {label} ₱{event.price[key].toLocaleString()}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4">
          <button
            onClick={() => navigate(`/event/${event.id}`)}
            className={`w-full font-bold py-2.5 rounded-xl transition active:scale-95
              ${expired
                ? 'bg-gray-800 text-gray-500 cursor-pointer hover:bg-gray-700'
                : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/30'
              }`}
          >
            {expired ? 'View Event Info' : 'View & Buy Tickets'}
          </button>
        </div>
      </div>
    </div>
  )
}
