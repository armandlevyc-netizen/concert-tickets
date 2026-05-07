import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { events, isEventExpired } from '../data/events'
import { SECTIONS } from '../components/SeatGrid'
import { getVenueCapacity } from '../data/venueConfig'
import { useAuth } from '../context/AuthContext'
import { Calendar, MapPin, Clock, Users, ArrowLeft, Mic2, Sparkles, AlertCircle, PlayCircle, ShieldCheck, Music } from 'lucide-react'

export default function EventDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  useEffect(() => {
    if (user && user.isAdmin) {
      navigate('/admin', { replace: true })
    }
  }, [user, navigate])

  const [eventsList, setEventsList] = useState(() => JSON.parse(localStorage.getItem('ct_events') || '[]'))

  useEffect(() => {
    const handleSync = () => {
      setEventsList(JSON.parse(localStorage.getItem('ct_events') || '[]'))
    }
    window.addEventListener('storage', handleSync)
    return () => window.removeEventListener('storage', handleSync)
  }, [])

  const event = eventsList.find(e => e.id === Number(id))
  const [selectedDate, setSelectedDate] = useState(0)
  const [stand, setStand] = useState('upper')

  if (!event) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950 text-center px-4">
      <AlertCircle size={48} className="text-gray-600 mb-4" />
      <p className="text-gray-400 mb-6 font-medium">We couldn't find the event you're looking for.</p>
      <button onClick={() => navigate('/')} className="bg-white text-black px-8 py-3 rounded-xl font-bold transition shadow-lg hover:bg-gray-200 flex items-center gap-2">
        <ArrowLeft size={18} /> Back to Events
      </button>
    </div>
  )

  const expired = isEventExpired(event)
  const chosenDate = event.altDates[selectedDate]
  const isSoldOut = chosenDate.status === 'soldout'

  return (
    <main className="bg-gray-950 min-h-screen pb-20">

      {/* Hero */}
      <div className="relative h-[50vh] min-h-[400px] overflow-hidden">
        <img src={event.image} alt={event.title} className="absolute inset-0 w-full h-full object-cover scale-105 animate-[kenburns_20s_ease-out_infinite_alternate]" />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/40 to-black/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-transparent opacity-60" />
        
        <div className="absolute bottom-0 left-0 right-0 max-w-6xl mx-auto px-6 pb-12 z-10">
          <button
            onClick={() => navigate('/')}
            className="text-gray-300 hover:text-white text-sm mb-6 flex items-center gap-2 transition group font-medium bg-black/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 w-fit"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to Events
          </button>
          
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 bg-indigo-400/10 border border-indigo-400/20 px-3 py-1.5 rounded-full backdrop-blur-md">
              {event.genre}
            </span>
            {expired && (
              <span className="text-[10px] font-black uppercase tracking-widest text-red-400 bg-red-400/10 border border-red-400/20 px-3 py-1.5 rounded-full backdrop-blur-md flex items-center gap-1.5">
                <Clock size={12} /> Event Ended
              </span>
            )}
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-black text-white leading-tight tracking-tight max-w-4xl">{event.title}</h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">

        {/* Left — main info */}
        <div className="lg:col-span-2 space-y-12">

          {/* About */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-px bg-indigo-500/50" />
              <h2 className="text-xs font-black uppercase tracking-widest text-indigo-400">About This Event</h2>
            </div>
            <p className="text-gray-300 leading-relaxed text-lg font-medium">{event.description}</p>
          </section>

          {/* Highlights */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-px bg-purple-500/50" />
              <h2 className="text-xs font-black uppercase tracking-widest text-purple-400">What to Expect</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {event.highlights.map((h, i) => (
                <div key={i} className="flex items-start gap-3 bg-white/[0.02] border border-white/5 p-4 rounded-2xl transition-colors hover:bg-white/[0.04]">
                  <Sparkles size={18} className="text-purple-400 mt-0.5 shrink-0" />
                  <span className="text-gray-300 font-medium">{h}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Event Details */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-px bg-emerald-500/50" />
              <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400">Event Details</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { icon: Mic2, label: 'Artist', value: event.artist },
                { icon: Clock, label: 'Duration', value: event.duration },
                { icon: Users, label: 'Age Limit', value: event.ageLimit },
                { icon: PlayCircle, label: 'Opening Act', value: event.openingAct },
                { icon: Music, label: 'Genre', value: event.genre },
                { icon: MapPin, label: 'Venue', value: chosenDate.venue },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="bg-white/[0.02] border border-white/5 rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon size={14} className="text-gray-500" />
                    <p className="text-gray-500 text-[10px] uppercase tracking-widest font-bold">{label}</p>
                  </div>
                  <p className="text-white font-bold">{value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Ticket Pricing */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-px bg-pink-500/50" />
              <h2 className="text-xs font-black uppercase tracking-widest text-pink-400">Ticket Pricing</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {SECTIONS.map(s => {
                const isVip = s.key === 'vip'
                const isGold = s.key === 'gold'
                
                const multiplier = stand === 'upper' ? 0.5 : 1.0
                const computedPrice = Math.round((event.price[s.key] || 0) * multiplier)
                
                return (
                  <div key={s.key} className={`relative rounded-3xl p-6 text-center border overflow-hidden
                    ${isVip ? 'bg-gradient-to-b from-yellow-500/10 to-transparent border-yellow-500/20' : 
                      isGold ? 'bg-gradient-to-b from-blue-500/10 to-transparent border-blue-500/20' : 
                      'bg-gradient-to-b from-emerald-500/10 to-transparent border-emerald-500/20'}`}
                  >
                    {isVip && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent" />}
                    
                    <span className={`inline-block text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border mb-4
                      ${isVip ? 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10' : 
                        isGold ? 'text-blue-400 border-blue-500/30 bg-blue-500/10' : 
                        'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'}`}
                    >
                      {s.label}
                    </span>
                    <p className={`font-black text-2xl ${isVip ? 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-500' : isGold ? 'text-blue-300' : 'text-emerald-300'}`}>
                      ₱{computedPrice.toLocaleString()}
                    </p>
                    <p className="text-gray-500 text-xs font-medium mt-1">per seat</p>
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        {/* Right — date picker + CTA */}
        <div className="space-y-6">
          <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 lg:p-8 backdrop-blur-xl sticky top-24 shadow-2xl">
            <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-6">Secure Your Tickets</h2>

            {expired ? (
              /* ── EXPIRED STATE ── */
              <div className="space-y-4">
                <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center">
                  <Clock size={32} className="text-red-400 mx-auto mb-3 opacity-80" />
                  <p className="text-red-400 font-black text-lg mb-1">Event Ended</p>
                  <p className="text-gray-400 text-sm font-medium">Ticket sales are no longer available.</p>
                </div>
                <div className="space-y-2 text-sm">
                  {event.altDates.map((d, i) => (
                    <div key={i} className="flex justify-between items-center px-4 py-3 bg-white/5 rounded-xl border border-white/5">
                      <span className="text-gray-300 font-medium">{d.date}</span>
                      <span className="text-gray-600 text-[10px] font-black uppercase tracking-widest">Concluded</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : event.isAvailable === false ? (
              /* ── SALES SUSPENDED STATE ── */
              <div className="space-y-4">
                <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 text-center">
                  <Clock size={32} className="text-red-400 mx-auto mb-3 opacity-80 animate-pulse" />
                  <p className="text-red-400 font-black text-lg mb-1">Sales Suspended</p>
                  <p className="text-gray-400 text-sm font-medium">This concert is currently unavailable for booking.</p>
                </div>
                <div className="space-y-2 text-sm">
                  {event.altDates.map((d, i) => (
                    <div key={i} className="flex justify-between items-center px-4 py-3 bg-white/5 rounded-xl border border-white/5">
                      <span className="text-gray-400 font-medium">{d.date}</span>
                      <span className="text-red-400 text-[10px] font-black uppercase tracking-widest">Unavailable</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* ── ACTIVE STATE ── */
              <>
                <div className="space-y-3">
                  {event.altDates.map((d, i) => {
                    const isSelected = i === selectedDate
                    const soldOut = d.status === 'soldout'
                    return (
                      <button
                        key={i}
                        onClick={() => !soldOut && setSelectedDate(i)}
                        disabled={soldOut}
                        className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden group
                          ${isSelected
                            ? 'border-indigo-500/50 bg-indigo-500/10 ring-1 ring-indigo-500/50'
                            : soldOut
                              ? 'border-white/5 bg-white/[0.01] opacity-50 cursor-not-allowed'
                              : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/20'
                          }`}
                      >
                        {isSelected && <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-transparent pointer-events-none" />}
                        
                        <div className="flex items-center justify-between relative z-10">
                          <div>
                            <p className={`font-bold text-base mb-1 ${isSelected ? 'text-white' : soldOut ? 'text-gray-500' : 'text-gray-200'}`}>
                              {d.date}
                            </p>
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                              <MapPin size={12} className={isSelected ? 'text-indigo-400' : ''} /> 
                              {d.venue}
                            </p>
                          </div>
                          {soldOut ? (
                            <span className="text-[10px] font-black text-red-400 bg-red-400/10 border border-red-400/20 px-2.5 py-1 rounded-md tracking-wider">SOLD OUT</span>
                          ) : isSelected ? (
                            <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center">
                              <ShieldCheck size={12} className="text-white" />
                            </div>
                          ) : (
                            <div className="w-5 h-5 rounded-full border-2 border-white/20 group-hover:border-white/40 transition-colors" />
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className="mt-8 pt-6 border-t border-white/5">
                  <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">Choose Floor Level</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'upper', icon: Users, label: 'Upper Tier', desc: 'Panoramic View' },
                      { value: 'lower', icon: Sparkles, label: 'Lower Tier', desc: 'Closer Action' },
                    ].map(opt => {
                      const Icon = opt.icon
                      const isSelected = stand === opt.value
                      return (
                        <button
                          key={opt.value}
                          onClick={() => setStand(opt.value)}
                          className={`text-left p-4 rounded-2xl border transition-all duration-300 flex flex-col items-start
                            ${isSelected
                              ? 'border-purple-500/50 bg-purple-500/10 ring-1 ring-purple-500/50'
                              : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/20'
                            }`}
                        >
                          <Icon size={20} className={`mb-3 ${isSelected ? 'text-purple-400' : 'text-gray-500'}`} />
                          <p className={`font-bold text-sm ${isSelected ? 'text-white' : 'text-gray-300'}`}>{opt.label}</p>
                          <p className="text-[10px] text-gray-500 font-medium mt-1 uppercase tracking-wider">{opt.desc}</p>
                        </button>
                      )
                    })}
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
                  className={`w-full mt-8 py-4 rounded-xl font-black text-lg transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] active:scale-[0.98]
                    ${isSoldOut
                      ? 'bg-white/5 text-gray-500 shadow-none cursor-not-allowed border border-white/10'
                      : 'bg-white text-black hover:bg-gray-100 hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] flex justify-center items-center gap-2 group'
                    }`}
                >
                  {isSoldOut ? 'Tickets Unavailable' : user ? (
                    <>Find Seats <ArrowLeft size={18} className="rotate-180 group-hover:translate-x-1 transition-transform" /></>
                  ) : 'Sign In to Purchase'}
                </button>

                {!isSoldOut && !user && (
                  <p className="text-center text-gray-500 text-xs font-medium mt-4">
                    <button onClick={() => navigate('/signup')} className="text-indigo-400 hover:text-indigo-300 transition-colors">Create an account</button> to access the interactive map
                  </p>
                )}
                {!isSoldOut && user && (
                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-500 font-medium">
                    <span className="flex items-center gap-1"><ShieldCheck size={14} className="text-emerald-400" /> Secure transaction</span>
                    <span>No hidden fees</span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
