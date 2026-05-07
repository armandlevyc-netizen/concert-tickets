import { useState, useEffect } from 'react'
import { Calendar, MapPin, Tag, Plus, Edit, Trash2, Shield, DollarSign, Clock, RefreshCw, X, Check, Eye, AlertTriangle } from 'lucide-react'

function humanToDateInput(str) {
  if (!str) return ''
  const dateObj = new Date(str)
  if (isNaN(dateObj.getTime())) return ''
  const y = dateObj.getFullYear()
  const m = String(dateObj.getMonth() + 1).padStart(2, '0')
  const d = String(dateObj.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function dateInputToHuman(val) {
  if (!val) return ''
  const dateObj = new Date(val)
  if (isNaN(dateObj.getTime())) return val
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

function isEventExpired(ev) {
  if (!ev || !ev.date) return false
  const eventDate = new Date(ev.date)
  if (isNaN(eventDate.getTime())) return false
  const now = new Date()
  now.setHours(0,0,0,0)
  return eventDate < now
}

export default function AdminDashboard() {
  const [events, setEvents] = useState([])
  const [showAddEditModal, setShowAddEditModal] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)
  
  // Custom Warning Modal state
  const [warningModal, setWarningModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Yes, Proceed',
    cancelText: 'Cancel',
    isDanger: false,
    onConfirm: null
  })

  // Custom Success Modal state
  const [successModal, setSuccessModal] = useState({
    isOpen: false,
    title: '',
    message: ''
  })

  // Form fields
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [date, setDate] = useState('')
  const [venue, setVenue] = useState('SM Mall of Asia Arena, Pasay')
  const [genre, setGenre] = useState('Pop')
  const [duration, setDuration] = useState('2 hrs')
  const [ageLimit, setAgeLimit] = useState('All ages')
  const [openingAct, setOpeningAct] = useState('')
  const [image, setImage] = useState('/images/bts.jpg')
  const [priceVip, setPriceVip] = useState(8000)
  const [priceGold, setPriceGold] = useState(5000) // Lower Box
  const [priceSilver, setPriceSilver] = useState(2500) // Gen Ad
  const [description, setDescription] = useState('')
  const [isAvailable, setIsAvailable] = useState(true)

  // Load from localStorage
  useEffect(() => {
    const list = JSON.parse(localStorage.getItem('ct_events') || '[]')
    setEvents(list)
  }, [])

  const handleOpenAdd = () => {
    setSelectedEvent(null)
    setTitle('')
    setArtist('')
    setDate('Dec 20, 2026')
    setVenue('SM Mall of Asia Arena, Pasay')
    setGenre('Pop')
    setDuration('2 hrs 30 mins')
    setAgeLimit('All ages')
    setOpeningAct('')
    setImage('/images/weeknd.jpg')
    setPriceVip(10000)
    setPriceGold(6000)
    setPriceSilver(3000)
    setDescription('An epic evening of live hits, stunning production, and memories to last a lifetime.')
    setIsAvailable(true)
    setShowAddEditModal(true)
  }

  const handleOpenEdit = (ev) => {
    setSelectedEvent(ev)
    setTitle(ev.title)
    setArtist(ev.artist)
    setDate(humanToDateInput(ev.date))
    setVenue(ev.venue)
    setGenre(ev.genre)
    setDuration(ev.duration || '2 hrs')
    setAgeLimit(ev.ageLimit || 'All ages')
    setOpeningAct(ev.openingAct || '')
    setImage(ev.image)
    setPriceVip(ev.price.vip)
    setPriceGold(ev.price.gold)
    setPriceSilver(ev.price.silver)
    setDescription(ev.description || '')
    setIsAvailable(ev.isAvailable !== false)
    setShowAddEditModal(true)
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImage(`/images/${file.name}`)
    }
  }

  const handleSave = (e) => {
    e.preventDefault()
    let updatedList = []
    const humanDate = dateInputToHuman(date)

    if (selectedEvent) {
      // Edit
      updatedList = events.map(ev => {
        if (ev.id === selectedEvent.id) {
          return {
            ...ev,
            title,
            artist,
            date: humanDate,
            venue,
            genre,
            duration,
            ageLimit,
            openingAct,
            image,
            price: { vip: Number(priceVip), gold: Number(priceGold), silver: Number(priceSilver) },
            description,
            isAvailable,
            altDates: [
              { date: humanDate, venue, status: ev.altDates?.[0]?.status || 'available' },
              ...(ev.altDates ? ev.altDates.slice(1).map(ad => ({ ...ad, venue })) : [])
            ]
          }
        }
        return ev
      })
    } else {
      // Create
      const newId = events.length > 0 ? Math.max(...events.map(ev => ev.id)) + 1 : 1
      const newEvent = {
        id: newId,
        title,
        artist,
        date: humanDate,
        venue,
        genre,
        duration,
        ageLimit,
        openingAct,
        image,
        price: { vip: Number(priceVip), gold: Number(priceGold), silver: Number(priceSilver) },
        description,
        isAvailable,
        highlights: ['High-energy choreography', 'Premium laser show', 'Multi-tier central stage set'],
        altDates: [
          { date: humanDate, venue, status: 'available' }
        ]
      }
      updatedList = [...events, newEvent]
    }

    localStorage.setItem('ct_events', JSON.stringify(updatedList))
    setEvents(updatedList)
    setShowAddEditModal(false)
    
    // Set custom success notification
    setSuccessModal({
      isOpen: true,
      title: 'Specifications Saved!',
      message: `The concert "${title}" was successfully updated and propagated live across the platform.`
    })

    // Force soft-reload to propagate across ESM imports if any cache issues exist
    window.dispatchEvent(new Event('storage'))
  }

  const handleDelete = (id) => {
    setWarningModal({
      isOpen: true,
      title: 'Delete Concert Event?',
      message: 'Are you absolutely sure you want to delete this event? This action is permanent and will remove all listing specifications, releasing any associated customer seats and refunding active tickets.',
      confirmText: 'Yes, Delete Event',
      cancelText: 'Cancel',
      isDanger: true,
      onConfirm: () => {
        const evToDel = events.find(e => e.id === id)
        const updatedList = events.filter(ev => ev.id !== id)
        localStorage.setItem('ct_events', JSON.stringify(updatedList))
        setEvents(updatedList)

        // Mark bookings as refunded/cancelled across all user files
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key && key.startsWith('ct_bookings_')) {
            const bookings = JSON.parse(localStorage.getItem(key) || '[]')
            const updatedBookings = bookings.map(b => b.eventId === id ? { ...b, status: 'refunded' } : b)
            localStorage.setItem(key, JSON.stringify(updatedBookings))
          }
        }

        window.dispatchEvent(new Event('storage'))
        setWarningModal(prev => ({ ...prev, isOpen: false }))

        // Trigger success dialog
        setSuccessModal({
          isOpen: true,
          title: 'Concert Deleted!',
          message: `The concert "${evToDel?.title || 'Event'}" has been deleted from listings and all active customer tickets have been marked as cancelled/refunded.`
        })
      }
    })
  }

  const handleResetSeats = (eventId) => {
    setWarningModal({
      isOpen: true,
      title: 'Reset Seating Allocations?',
      message: 'All stadium seats for this concert will be released. Active customer bookings for this show will be preserved in their inventory but flagged as "CANCELLED & REFUNDED". Proceed with caution.',
      confirmText: 'Yes, Reset Seats',
      cancelText: 'Cancel',
      isDanger: true,
      onConfirm: () => {
        localStorage.removeItem(`ct_sold_${eventId}`)
        localStorage.setItem(`ct_override_presold_${eventId}`, 'true')
        
        // Soft-cancel customer bookings across all user files
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (key && key.startsWith('ct_bookings_')) {
            const bookings = JSON.parse(localStorage.getItem(key) || '[]')
            const updatedBookings = bookings.map(b => b.eventId === eventId ? { ...b, status: 'refunded' } : b)
            localStorage.setItem(key, JSON.stringify(updatedBookings))
          }
        }
        
        // Dispatch storage event to notify standard pages in real-time
        window.dispatchEvent(new Event('storage'))
        setWarningModal(prev => ({ ...prev, isOpen: false }))

        // Trigger success dialog
        const originalEv = events.find(e => e.id === eventId)
        setSuccessModal({
          isOpen: true,
          title: 'Seat Allocation Reset Completed!',
          message: `Physical seating allocations for "${originalEv?.title || 'Event'}" have been reset. Purchased customer boarding tickets have been flagged as CANCELLED & REFUNDED.`
        })
      }
    })
  }

  return (
    <main className="bg-gray-950 min-h-screen pb-20 pt-10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Title */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold tracking-widest uppercase mb-3">
              <Shield size={14} /> Systems Administrator
            </div>
            <h1 className="text-4xl font-black text-white tracking-tight">The Arena Management Console</h1>
            <p className="text-gray-400 text-sm mt-1">Add, edit, delete, or reset ticket allocations for all upcoming and current events.</p>
          </div>
          
          <button 
            onClick={handleOpenAdd}
            className="bg-indigo-500 hover:bg-indigo-600 text-white font-black px-6 py-3.5 rounded-2xl transition-all shadow-[0_0_30px_rgba(99,102,241,0.2)] hover:shadow-[0_0_40px_rgba(99,102,241,0.4)] flex items-center gap-2 text-sm uppercase tracking-wider"
          >
            <Plus size={18} /> Create New Concert
          </button>
        </div>

        {/* Console Panel */}
        <div className="bg-white/[0.02] border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
          <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock size={18} className="text-indigo-400" /> Active Event Registrations ({events.length})
            </h2>
            <div className="text-xs text-gray-500 font-mono">Simulating Database (localStorage Mode)</div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-[10px] text-gray-500 uppercase font-black tracking-wider bg-black/20">
                  <th className="px-4 py-4">Poster & Event Title</th>
                  <th className="px-4 py-4">Artist / Genre</th>
                  <th className="px-4 py-4">Scheduling & Location</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Seat Pricing Grid</th>
                  <th className="px-4 py-4 text-right">Actions Panel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-white/[0.01] transition-colors">
                    
                    {/* Title & Image */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-4">
                        <img 
                          src={ev.image} 
                          alt={ev.title} 
                          className="w-12 h-16 rounded-xl object-cover border border-white/10 shrink-0" 
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-black text-white truncate max-w-xs">{ev.title}</p>
                          <p className="text-xs text-gray-400 font-semibold">ID: #{ev.id}</p>
                        </div>
                      </div>
                    </td>

                    {/* Artist & Genre */}
                    <td className="px-4 py-4">
                      <p className="text-sm font-bold text-gray-200">{ev.artist}</p>
                      <span className="inline-block mt-1 text-[10px] px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold rounded">
                        {ev.genre}
                      </span>
                    </td>

                    {/* Scheduling & Location */}
                    <td className="px-4 py-4">
                      <p className="text-xs font-bold text-gray-300 flex items-center gap-1.5"><Calendar size={13} className="text-indigo-400" /> {ev.date}</p>
                      <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-1 truncate max-w-xs"><MapPin size={13} className="text-purple-400" /> {ev.venue}</p>
                    </td>

                    {/* Status badge */}
                    <td className="px-4 py-4">
                      {isEventExpired(ev) ? (
                        <span className="inline-block px-2.5 py-1 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl uppercase text-[9px] tracking-wider font-black">
                          Concluded
                        </span>
                      ) : ev.isAvailable === false ? (
                        <span className="inline-block px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl uppercase text-[9px] tracking-wider font-black">
                          Suspended
                        </span>
                      ) : (
                        <span className="inline-block px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl uppercase text-[9px] tracking-wider font-black">
                          Active Sales
                        </span>
                      )}
                    </td>

                    {/* Pricing */}
                    <td className="px-4 py-4">
                      <div className="space-y-1 font-mono text-[10px] text-gray-400 font-bold">
                        <div><span className="text-yellow-400">VIP:</span> ₱{ev.price?.vip?.toLocaleString()}</div>
                        <div><span className="text-blue-400">L. Box:</span> ₱{ev.price?.gold?.toLocaleString()}</div>
                        <div><span className="text-emerald-400">G. Ad:</span> ₱{ev.price?.silver?.toLocaleString()}</div>
                      </div>
                    </td>

                    {/* Action Console */}
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        <button 
                          onClick={() => handleResetSeats(ev.id)}
                          title="Reset Seat Allocations"
                          className="p-2.5 bg-white/5 hover:bg-yellow-500/10 text-gray-400 hover:text-yellow-400 border border-white/10 rounded-xl transition-all"
                        >
                          <RefreshCw size={15} />
                        </button>
                        <button 
                          onClick={() => handleOpenEdit(ev)}
                          title="Edit Event Specs"
                          className="p-2.5 bg-white/5 hover:bg-indigo-500/10 text-gray-400 hover:text-indigo-400 border border-white/10 rounded-xl transition-all"
                        >
                          <Edit size={15} />
                        </button>
                        <button 
                          onClick={() => handleDelete(ev.id)}
                          title="Erase Event"
                          className="p-2.5 bg-white/5 hover:bg-red-500/10 text-gray-400 hover:text-red-400 border border-white/10 rounded-xl transition-all"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* CREATE & EDIT Spec Modal */}
      {showAddEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <form onSubmit={handleSave} className="bg-gray-900 border border-white/10 rounded-3xl p-6 sm:p-8 max-w-2xl w-full space-y-6 shadow-2xl relative my-8">
            <button 
              type="button" 
              onClick={() => setShowAddEditModal(false)}
              className="absolute top-6 right-6 text-gray-500 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>

            <h3 className="text-2xl font-black text-white">
              {selectedEvent ? 'Update Concert Specifications' : 'Deploy New Concert Event'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Concert Title</label>
                <input 
                  type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Arirang World Tour"
                  className="w-full text-white bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Artist / Group Name</label>
                <input 
                  type="text" required value={artist} onChange={(e) => setArtist(e.target.value)}
                  placeholder="e.g. BTS"
                  className="w-full text-white bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Schedule Date</label>
                <input 
                  type="date" required 
                  value={humanToDateInput(date)} 
                  onChange={(e) => setDate(dateInputToHuman(e.target.value))}
                  className="w-full text-white bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-sm font-mono"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Arena Venue</label>
                <input 
                  type="text" required value={venue} onChange={(e) => setVenue(e.target.value)}
                  placeholder="e.g. SM Mall of Asia Arena, Pasay"
                  className="w-full text-white bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Genre</label>
                <input 
                  type="text" required value={genre} onChange={(e) => setGenre(e.target.value)}
                  placeholder="e.g. K-Pop / OPM"
                  className="w-full text-white bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Event Poster Image</label>
                <div className="flex gap-4 items-center">
                  <div className="shrink-0 w-12 h-16 rounded-xl border border-white/10 bg-black/50 overflow-hidden flex items-center justify-center">
                    {image ? (
                      <img src={image} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-gray-600 font-bold uppercase">No Image</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden" 
                      id="poster-upload"
                    />
                    <label 
                      htmlFor="poster-upload"
                      className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 text-xs text-white hover:bg-white/10 font-bold transition-all uppercase tracking-wider"
                    >
                      Choose Image File
                    </label>
                    <p className="text-[10px] text-gray-500 mt-1 font-medium font-mono truncate">{image || 'No file chosen'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-b border-white/5 py-5">
              <div>
                <label className="text-xs text-yellow-400 font-bold uppercase tracking-wider block mb-1">VIP Pricing (₱)</label>
                <input 
                  type="number" required value={priceVip} onChange={(e) => setPriceVip(e.target.value)}
                  className="w-full text-white bg-black/50 border border-yellow-500/20 rounded-xl px-4 py-2.5 focus:outline-none focus:border-yellow-500 text-sm font-mono"
                />
              </div>
              <div>
                <label className="text-xs text-blue-400 font-bold uppercase tracking-wider block mb-1">Lower Box Pricing (₱)</label>
                <input 
                  type="number" required value={priceGold} onChange={(e) => setPriceGold(e.target.value)}
                  className="w-full text-white bg-black/50 border border-blue-500/20 rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 text-sm font-mono"
                />
              </div>
              <div>
                <label className="text-xs text-emerald-400 font-bold uppercase tracking-wider block mb-1">Gen Ad Pricing (₱)</label>
                <input 
                  type="number" required value={priceSilver} onChange={(e) => setPriceSilver(e.target.value)}
                  className="w-full text-white bg-black/50 border border-emerald-500/20 rounded-xl px-4 py-2.5 focus:outline-none focus:border-emerald-500 text-sm font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5">
              <div>
                <p className="text-white font-bold text-sm">Ticket Sales Status</p>
                <p className="text-xs text-gray-500">Enable or disable ticket purchasing and homepage availability for this show</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAvailable(!isAvailable)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none
                  ${isAvailable ? 'bg-indigo-500' : 'bg-gray-700'}`}
              >
                <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                  ${isAvailable ? 'translate-x-5' : 'translate-x-0'}`}
                />
              </button>
            </div>

            <div>
              <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block mb-1">Concert Details / Summary</label>
              <textarea 
                rows="3" required value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="Give a detailed description about the production..."
                className="w-full text-white bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-sm"
              />
            </div>

            <div className="flex gap-4 pt-2">
              <button 
                type="submit" 
                className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white font-black py-3.5 rounded-2xl text-sm transition-colors uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <Check size={18} /> Save Event Specifications
              </button>
              <button 
                type="button" 
                onClick={() => setShowAddEditModal(false)}
                className="flex-1 bg-white/5 hover:bg-white/10 text-gray-300 font-black py-3.5 rounded-2xl text-sm transition-colors uppercase tracking-wider"
              >
                Dismiss Modal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Custom warningModal dialog portal */}
      {warningModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-md bg-gray-900 border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
            {/* Top decorative hazard pattern */}
            <div className={`absolute top-0 left-0 right-0 h-1 ${warningModal.isDanger ? 'bg-gradient-to-r from-red-500 to-amber-500' : 'bg-indigo-500'}`} />
            
            <div className="flex flex-col items-center text-center mt-3">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${warningModal.isDanger ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'}`}>
                <AlertTriangle size={28} />
              </div>
              
              <h3 className="text-white font-black text-xl tracking-tight mb-2">
                {warningModal.title}
              </h3>
              
              <p className="text-gray-400 text-sm font-medium leading-relaxed mb-6">
                {warningModal.message}
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={warningModal.onConfirm}
                className={`flex-1 py-3 px-4 rounded-xl font-black text-xs tracking-wider uppercase transition-all duration-300
                  ${warningModal.isDanger 
                    ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20' 
                    : 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  }`}
              >
                {warningModal.confirmText}
              </button>
              <button
                onClick={() => setWarningModal(prev => ({ ...prev, isOpen: false }))}
                className="flex-1 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-gray-300 font-black text-xs tracking-wider uppercase transition-all duration-300"
              >
                {warningModal.cancelText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom successModal dialog portal */}
      {successModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-md bg-gray-900 border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
            {/* Top decorative success pattern */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500" />
            
            <div className="flex flex-col items-center text-center mt-3">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Check size={28} />
              </div>
              
              <h3 className="text-white font-black text-xl tracking-tight mb-2">
                {successModal.title}
              </h3>
              
              <p className="text-gray-400 text-sm font-medium leading-relaxed mb-6">
                {successModal.message}
              </p>
            </div>
            
            <button
              onClick={() => setSuccessModal(prev => ({ ...prev, isOpen: false }))}
              className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs tracking-wider uppercase transition-all duration-300 shadow-lg shadow-emerald-500/20"
            >
              Excellent, Got It!
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
