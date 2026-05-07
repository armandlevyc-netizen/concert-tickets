import { useNavigate } from 'react-router-dom'
import { isEventExpired } from '../data/events'
import { Calendar, MapPin, ArrowRight } from 'lucide-react'

export default function EventCard({ event }) {
  const navigate = useNavigate()
  const expired = isEventExpired(event)
  const isUnavailable = event.isAvailable === false

  return (
    <div 
      onClick={() => navigate(`/event/${event.id}`)}
      className={`group relative bg-white/[0.02] rounded-3xl overflow-hidden border backdrop-blur-md transition-all duration-500 flex flex-col hover:-translate-y-1 hover:shadow-2xl hover:shadow-purple-500/10 cursor-pointer
      ${expired || isUnavailable
        ? 'border-white/5 opacity-60 grayscale'
        : 'border-white/10 hover:border-purple-500/30'
      }`}
    >
      {/* Glow Effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Image */}
      <div className="relative overflow-hidden h-56">
        <img
          src={event.image}
          alt={event.title}
          className={`w-full h-full object-cover transition-transform duration-700 ${!expired && !isUnavailable && 'group-hover:scale-105'}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/20 to-transparent" />

        {/* Genre badge */}
        <span className="absolute top-4 left-4 bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full">
          {event.genre}
        </span>

        {/* Expired overlay badge */}
        {expired && (
          <div className="absolute inset-0 flex items-center justify-center backdrop-blur-sm bg-black/40">
            <span className="bg-gray-900/90 text-gray-400 text-xs font-black uppercase tracking-widest px-6 py-2.5 rounded-full border border-gray-700">
              Event Ended
            </span>
          </div>
        )}
        {!expired && isUnavailable && (
          <div className="absolute inset-0 flex items-center justify-center backdrop-blur-sm bg-black/40">
            <span className="bg-red-950/90 text-red-400 text-xs font-black uppercase tracking-widest px-6 py-2.5 rounded-full border border-red-800">
              Sales Suspended
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1 relative z-10">
        <h3 className="font-extrabold text-xl text-white leading-tight mb-4 group-hover:text-purple-400 transition-colors">{event.title}</h3>
        
        <div className="space-y-2 mb-6">
          <div className="flex items-center gap-2.5 text-gray-400">
            <Calendar size={15} className="text-purple-400/70" />
            <span className="text-sm font-medium">{event.date}</span>
          </div>
          <div className="flex items-center gap-2.5 text-gray-400">
            <MapPin size={15} className="text-purple-400/70" />
            <span className="text-sm font-medium truncate">{event.venue}</span>
          </div>
        </div>

        {/* Price tiers */}
        <div className="flex flex-wrap gap-2 mt-auto">
          {[
            { label: 'VIP',       key: 'vip',    color: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' },
            { label: 'Lower Box', key: 'gold',   color: 'bg-blue-500/10 text-blue-400 border border-blue-500/20' },
            { label: 'Gen Ad',    key: 'silver', color: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' },
          ].map(({ label, key, color }) => (
            <span key={key} className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${color}`}>
              {label} ₱{(event.price[key] / 1000).toFixed(1)}k
            </span>
          ))}
        </div>

        <div className="mt-6 pt-5 border-t border-white/5">
          <button
            className={`w-full font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 group/btn
              ${expired || isUnavailable
                ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                : 'bg-white text-black hover:bg-gray-100 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)] active:scale-[0.98]'
              }`}
          >
            {expired ? 'Event Ended' : isUnavailable ? 'Sales Suspended' : 'Get Tickets'}
            {!expired && !isUnavailable && <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />}
          </button>
        </div>
      </div>
    </div>
  )
}
