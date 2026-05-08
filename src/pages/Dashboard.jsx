import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { events, isEventExpired } from '../data/events'
import EventCard from '../components/EventCard'
import { Music, MapPin, Ticket, Sparkles, ChevronLeft, ChevronRight, Calendar, ArrowRight } from 'lucide-react'

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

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

  const upcoming = eventsList.filter(e => !isEventExpired(e))
  const past     = eventsList.filter(e =>  isEventExpired(e))

  // Sort upcoming events by newest (highest ID) first so that newly deployed concerts automatically get featured spotlight promotion
  const sortedUpcoming = [...upcoming].sort((a, b) => b.id - a.id)
  const featured = sortedUpcoming.filter(e => e.isAvailable !== false)

  const [activeSlide, setActiveSlide] = useState(0)
  const [activeTab, setActiveTab] = useState('upcoming')
  const location = useLocation()

  // Auto-play interval
  useEffect(() => {
    if (featured.length === 0) return
    const timer = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % featured.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [featured.length])

  useEffect(() => {
    const hash = location.hash.replace('#', '')
    const mapping = { 'upcoming-events': 'upcoming', 'past-events': 'past', venues: 'venues' }
    if (mapping[hash]) {
      setActiveTab(mapping[hash])
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' })
      }, 120)
    }
  }, [location.hash])

  const nextSlide = () => {
    setActiveSlide(prev => (prev + 1) % featured.length)
  }

  const prevSlide = () => {
    setActiveSlide(prev => (prev - 1 + featured.length) % featured.length)
  }

  return (
    <main className="bg-gray-950 min-h-screen">
      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-gray-950 border-b border-white/5">
        <div className="absolute inset-0 opacity-20 mix-blend-screen"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #6366f1 0%, transparent 40%), radial-gradient(circle at 80% 20%, #a855f7 0%, transparent 40%)' }}
        />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] [mask-image:linear-gradient(to_bottom,white,transparent)]" />
        
        <div className="relative max-w-[1400px] mx-auto px-6 pt-16 pb-12 text-center z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-6 backdrop-blur-md">
            <Sparkles size={14} className="text-purple-400" />
            The Arena Exclusive
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-white leading-tight mb-6 tracking-tighter">
            Live Events <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
              Philippines
            </span>
          </h1>
          <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto font-medium">
            Grab your seats before they sell out. World-class artists, unforgettable nights, and premium experiences.
          </p>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-12 space-y-20 relative">

        {/* Cinematic Concert Banner Carousel */}
        {featured.length > 0 && (
          <section className="relative group">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-px bg-indigo-500/50" />
              <h2 className="text-xs font-black uppercase tracking-widest text-indigo-400">Featured Spotlights</h2>
            </div>

            <div className="relative h-[380px] sm:h-[480px] rounded-3xl overflow-hidden border border-white/10 bg-gray-900 shadow-[0_0_50px_rgba(0,0,0,0.8)]">
              {featured.map((event, idx) => (
                <div
                  key={event.id}
                  onClick={() => navigate(`/event/${event.id}`)}
                  className={`absolute inset-0 transition-all duration-1000 ease-in-out cursor-pointer ${idx === activeSlide ? 'opacity-100 z-10 scale-100' : 'opacity-0 z-0 scale-105 pointer-events-none'}`}
                >
                  {/* Banner Image */}
                  <img
                    src={event.image}
                    alt={event.title}
                    className="absolute inset-0 w-full h-full object-cover filter brightness-[0.45] contrast-[1.05]"
                  />
                  {/* Multi-layered gradients for depth */}
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/40 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-950/80 via-gray-950/10 to-transparent hidden md:block" />

                  {/* Glassmorphic Event Panel Overlaid */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-12 md:max-w-2xl z-20 flex flex-col items-start">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-[10px] font-black uppercase tracking-widest mb-4 backdrop-blur-md">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                      Now On Sale
                    </div>

                    <h3 className="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight mb-4 drop-shadow-md">
                      {event.title}
                    </h3>

                    {/* Metadata details */}
                    <div className="flex flex-wrap gap-x-6 gap-y-2 mb-6 text-sm text-gray-300 font-medium">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-purple-400" />
                        <span>{event.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-pink-400" />
                        <span>{event.venue}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => navigate(`/event/${event.id}`)}
                      className="bg-white hover:bg-gray-100 text-black font-black px-8 py-4 rounded-2xl transition-all shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] active:scale-[0.98] flex items-center gap-2 group/btn"
                    >
                      Book Your Seats <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Slider Arrows (Hidden on mobile, showing on hover on desktop) */}
              <button
                onClick={prevSlide}
                className="absolute left-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-black/40 border border-white/10 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all opacity-0 group-hover:opacity-100 backdrop-blur-md hidden sm:flex"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-black/40 border border-white/10 text-white flex items-center justify-center hover:bg-white hover:text-black transition-all opacity-0 group-hover:opacity-100 backdrop-blur-md hidden sm:flex"
              >
                <ChevronRight size={24} />
              </button>

              {/* Slide Indicators / Dots */}
              <div className="absolute bottom-6 right-6 sm:right-12 z-30 flex gap-2">
                {featured.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 ${idx === activeSlide ? 'w-8 bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'w-2.5 bg-white/30 hover:bg-white/50'}`}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-black text-white tracking-tight">Browse Events</h2>
            <p className="text-gray-400 text-sm mt-1">Switch between upcoming shows, venues, and past events for a cleaner experience.</p>
          </div>
          <div className="inline-flex rounded-full bg-white/5 border border-white/10 p-1">
            {[
              { key: 'upcoming', label: 'Upcoming Events' },
              { key: 'venues', label: 'Venues' },
              { key: 'past', label: 'Past Events' },
            ].map(tab => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest transition ${activeTab === tab.key ? 'bg-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.25)]' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'upcoming' && (
          <section id="upcoming-events">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
              <div>
                <h2 className="text-3xl font-black text-white tracking-tight">Upcoming Events</h2>
                <p className="text-gray-400 font-medium mt-1">{upcoming.length} show{upcoming.length !== 1 ? 's' : ''} available</p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-4 py-2 rounded-xl backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                On Sale Now
              </div>
            </div>
            {upcoming.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {upcoming.map(event => <EventCard key={event.id} event={event} />)}
              </div>
            ) : (
              <div className="rounded-3xl border border-white/5 bg-white/[0.02] p-12 text-center text-gray-400">No upcoming events are available at the moment.</div>
            )}
          </section>
        )}

        {activeTab === 'venues' && (() => {
          const venueSet = {}
          eventsList.forEach(e => { if (e.venue) venueSet[e.venue] = (venueSet[e.venue] || 0) + 1 })
          const venues = Object.entries(venueSet).sort((a, b) => b[1] - a[1])
          return (
            <section id="venues">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
                <div>
                  <h2 className="text-3xl font-black text-white tracking-tight">Venues</h2>
                  <p className="text-gray-400 font-medium mt-1">{venues.length} venue{venues.length !== 1 ? 's' : ''} hosting events</p>
                </div>
              </div>
              {venues.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {venues.map(([venue, count]) => (
                    <div key={venue} className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 flex items-center gap-4 hover:border-indigo-500/30 transition-colors">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                        <MapPin size={18} className="text-indigo-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-white font-bold text-sm truncate">{venue}</p>
                        <p className="text-gray-500 text-xs mt-0.5">{count} event{count !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-3xl border border-white/5 bg-white/[0.02] p-12 text-center text-gray-400">No venue data available yet.</div>
              )}
            </section>
          )
        })()}

        {activeTab === 'past' && (
          <section id="past-events">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
              <div>
                <h2 className="text-3xl font-black text-gray-500 tracking-tight">Past Events</h2>
                <p className="text-gray-600 font-medium mt-1">{past.length} ended show{past.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            {past.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {past.map(event => <EventCard key={event.id} event={event} />)}
              </div>
            ) : (
              <div className="rounded-3xl border border-white/5 bg-white/[0.02] p-12 text-center text-gray-400">No past events have been recorded yet.</div>
            )}
          </section>
        )}
      </div>
    </main>
  )
}
