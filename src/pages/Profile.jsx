import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { User, Mail, ShieldCheck, Key, CreditCard, Edit2, CheckCircle2, Check, X, Plus } from 'lucide-react'

export default function Profile() {
  const { user } = useAuth()
  
  if (!user) return null

  // Splitting the name to simulate first/last name
  const [initialFirst, ...initialLastParts] = (user.name || 'France Rivera').split(' ')
  const initialLast = initialLastParts.join(' ')

  // States
  const [isEditing, setIsEditing] = useState(false)
  const [firstName, setFirstName] = useState(initialFirst)
  const [lastName, setLastName] = useState(initialLast)
  const [username, setUsername] = useState(user.username || user.email.split('@')[0])
  
  const [email, setEmail] = useState(user.email)
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [tempEmail, setTempEmail] = useState(user.email)

  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [password, setPassword] = useState('••••••••')
  const [newPassword, setNewPassword] = useState('')

  const [showCardModal, setShowCardModal] = useState(false)
  const [cards, setCards] = useState([
    { id: 1, brand: 'VISA', last4: '4242', exp: '12/28', isDefault: true }
  ])
  const [newCardNum, setNewCardNum] = useState('')
  const [newCardExp, setNewCardExp] = useState('')

  const handleSaveProfile = () => {
    setIsEditing(false)
    user.name = `${firstName} ${lastName}`
    user.username = username
    localStorage.setItem('ct_user', JSON.stringify(user))

    // Persist into user ledger
    const users = JSON.parse(localStorage.getItem('ct_users') || '[]')
    const updatedUsers = users.map(u => {
      if (u.email === user.email) {
        return { ...u, name: user.name, username }
      }
      return u
    })
    localStorage.setItem('ct_users', JSON.stringify(updatedUsers))
  }

  const handleSaveEmail = (e) => {
    e.preventDefault()
    setEmail(tempEmail)
    user.email = tempEmail
    setShowEmailModal(false)
  }

  const handleSavePassword = (e) => {
    e.preventDefault()
    if (newPassword.trim()) {
      setPassword('••••••••') // Keep masked but confirm update
      alert('Password updated successfully!')
    }
    setShowPasswordModal(false)
    setNewPassword('')
  }

  const handleAddCard = (e) => {
    e.preventDefault()
    if (newCardNum.length >= 4) {
      const last4 = newCardNum.slice(-4)
      const brand = newCardNum.startsWith('5') ? 'Mastercard' : 'VISA'
      setCards([...cards, {
        id: Date.now(),
        brand,
        last4,
        exp: newCardExp || '12/29',
        isDefault: false
      }])
    }
    setShowCardModal(false)
    setNewCardNum('')
    setNewCardExp('')
  }

  return (
    <main className="bg-gray-950 min-h-screen pb-20 pt-10 relative">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-3xl font-black text-white tracking-tight mb-8">My Profile</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Sidebar - Quick Info */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(99,102,241,0.3)]">
                <span className="text-4xl font-black text-white">{firstName[0] || 'U'}</span>
              </div>
              <h2 className="text-xl font-bold text-white">{firstName} {lastName}</h2>
              <p className="text-indigo-400 text-sm font-medium mb-3">@{username}</p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-bold tracking-widest uppercase">
                <CheckCircle2 size={14} /> Verified Account
              </div>
            </div>
          </div>

          {/* Right Content - Account Details */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Personal Information */}
            <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <User size={18} className="text-indigo-400" /> Account Information
                </h3>
                {!isEditing ? (
                  <button 
                    onClick={() => setIsEditing(true)} 
                    className="text-gray-500 hover:text-indigo-400 transition-colors flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/5 px-3 py-1.5 rounded-lg"
                  >
                    <Edit2 size={14} /> Edit Info
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button 
                      onClick={handleSaveProfile} 
                      className="text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1 text-xs font-bold uppercase tracking-wider bg-emerald-500/10 px-3 py-1.5 rounded-lg"
                    >
                      <Check size={14} /> Save
                    </button>
                    <button 
                      onClick={() => {
                        setIsEditing(false)
                        setFirstName(initialFirst)
                        setLastName(initialLast)
                      }} 
                      className="text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 text-xs font-bold uppercase tracking-wider bg-red-500/10 px-3 py-1.5 rounded-lg"
                    >
                      <X size={14} /> Cancel
                    </button>
                  </div>
                )}
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">First Name</p>
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={firstName} 
                      onChange={(e) => setFirstName(e.target.value)} 
                      className="w-full text-white font-medium bg-black/60 px-4 py-2.5 rounded-xl border border-indigo-500/40 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  ) : (
                    <p className="text-gray-200 font-medium bg-black/40 px-4 py-2.5 rounded-xl border border-white/5">{firstName}</p>
                  )}
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Last Name</p>
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={lastName} 
                      onChange={(e) => setLastName(e.target.value)} 
                      className="w-full text-white font-medium bg-black/60 px-4 py-2.5 rounded-xl border border-indigo-500/40 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  ) : (
                    <p className="text-gray-200 font-medium bg-black/40 px-4 py-2.5 rounded-xl border border-white/5">{lastName}</p>
                  )}
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Username</p>
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={username} 
                      onChange={(e) => setUsername(e.target.value)} 
                      className="w-full text-white font-medium bg-black/60 px-4 py-2.5 rounded-xl border border-indigo-500/40 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  ) : (
                    <p className="text-gray-200 font-medium bg-black/40 px-4 py-2.5 rounded-xl border border-white/5">{username}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Security */}
            <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 sm:p-8">
              <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-6">
                <ShieldCheck size={18} className="text-purple-400" /> Security Settings
              </h3>
              
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-black/40 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                      <Mail size={18} className="text-gray-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-200">Email Address</p>
                      <p className="text-xs text-gray-500">{email}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => { setTempEmail(email); setShowEmailModal(true) }}
                    className="text-xs font-bold text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Change Email
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-black/40 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                      <Key size={18} className="text-gray-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-200">Password</p>
                      <p className="text-xs text-gray-500 font-mono">{password}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowPasswordModal(true)}
                    className="text-xs font-bold text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Change Password
                  </button>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <CreditCard size={18} className="text-emerald-400" /> Payment Information
                </h3>
                <button 
                  onClick={() => setShowCardModal(true)}
                  className="text-xs font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 px-4 py-2 rounded-lg transition-colors flex items-center gap-1"
                >
                  <Plus size={14} /> Add Card
                </button>
              </div>
              
              <div className="space-y-3">
                {cards.map(card => (
                  <div key={card.id} className="flex items-center justify-between p-4 bg-black/40 rounded-2xl border border-white/5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-8 rounded bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center">
                        <span className="text-white text-[10px] font-black italic">{card.brand}</span>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-200">{card.brand} ending in {card.last4}</p>
                        <p className="text-xs text-gray-500">Expires {card.exp}</p>
                      </div>
                    </div>
                    {card.isDefault && (
                      <div className="px-3 py-1 bg-white/5 rounded-md text-xs text-gray-400 font-medium">Default</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* --- MODALS --- */}
      
      {/* Email Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form onSubmit={handleSaveEmail} className="bg-gray-900 border border-white/10 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Update Email Address</h3>
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">New Email Address</label>
              <input 
                type="email" 
                required
                value={tempEmail} 
                onChange={(e) => setTempEmail(e.target.value)}
                className="w-full text-white bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-sm"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button 
                type="submit" 
                className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
              >
                Save Email
              </button>
              <button 
                type="button" 
                onClick={() => setShowEmailModal(false)}
                className="flex-1 bg-white/5 hover:bg-white/10 text-gray-300 font-bold py-2.5 rounded-xl text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form onSubmit={handleSavePassword} className="bg-gray-900 border border-white/10 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Update Password</h3>
            <div>
              <label className="text-xs text-gray-400 font-medium mb-1 block">New Password</label>
              <input 
                type="password" 
                required
                placeholder="Enter new password"
                value={newPassword} 
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full text-white bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-sm"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button 
                type="submit" 
                className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
              >
                Save Password
              </button>
              <button 
                type="button" 
                onClick={() => setShowPasswordModal(false)}
                className="flex-1 bg-white/5 hover:bg-white/10 text-gray-300 font-bold py-2.5 rounded-xl text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Card Modal */}
      {showCardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form onSubmit={handleAddCard} className="bg-gray-900 border border-white/10 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white">Add Payment Card</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1 block">Card Number</label>
                <input 
                  type="text" 
                  maxLength="16"
                  placeholder="4242 4242 4242 4242"
                  required
                  value={newCardNum} 
                  onChange={(e) => setNewCardNum(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-white bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-sm font-mono"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-medium mb-1 block">Expiry Date</label>
                <input 
                  type="text" 
                  maxLength="5"
                  placeholder="MM/YY"
                  required
                  value={newCardExp} 
                  onChange={(e) => setNewCardExp(e.target.value)}
                  className="w-full text-white bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button 
                type="submit" 
                className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
              >
                Add Card
              </button>
              <button 
                type="button" 
                onClick={() => setShowCardModal(false)}
                className="flex-1 bg-white/5 hover:bg-white/10 text-gray-300 font-bold py-2.5 rounded-xl text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  )
}
