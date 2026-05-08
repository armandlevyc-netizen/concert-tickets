import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Ticket, LogOut, User, Music, Shield } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const bookingCount = user
    ? JSON.parse(localStorage.getItem(`ct_bookings_${user.email}`) || '[]').length
    : 0

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <nav className="sticky top-0 z-50 bg-gray-950/80 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 group">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl group-hover:scale-105 transition-transform">
          <Music size={18} className="text-white" />
        </div>
        <span className="text-xl font-black tracking-tight text-white">
          The <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Arena</span>
        </span>
      </Link>

      <div className="flex items-center gap-4">
        {user ? (
          <>
            {user.isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-xl uppercase tracking-wider"
              >
                <Shield size={14} />
                <span className="hidden md:inline">Admin Panel</span>
              </Link>
            )}

            {!user.isAdmin && (
              <Link
                to="/bookings"
                className="relative flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors px-2 py-1.5"
              >
                <Ticket size={18} />
                <span className="hidden sm:inline">My Tickets</span>
                {bookingCount > 0 && (
                  <span className="absolute -top-1 -right-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow-lg shadow-purple-500/30">
                    {bookingCount}
                  </span>
                )}
              </Link>
            )}
            
            <div className="h-4 w-px bg-white/10 hidden sm:block"></div>
            
            <Link to="/profile" className="hidden sm:flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors group">
              <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-indigo-500/50 group-hover:bg-indigo-500/10 transition-colors">
                <User size={14} className="text-gray-300 group-hover:text-indigo-400 transition-colors" />
              </div>
              <span className="font-medium text-gray-200 group-hover:text-white transition-colors">{user.name}</span>
            </Link>
            
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm bg-white/5 hover:bg-white/10 border border-white/5 px-4 py-2 rounded-xl transition-all hover:text-white text-gray-400 font-medium"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-sm text-gray-400 hover:text-white font-medium transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link
              to="/signup"
              className="text-sm bg-white text-black hover:bg-gray-100 px-5 py-2 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)]"
            >
              Create Account
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
