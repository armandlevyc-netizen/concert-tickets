import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const bookingCount = user
    ? JSON.parse(localStorage.getItem(`ct_bookings_${user.email}`) || '[]').length
    : 0

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <nav className="sticky top-0 z-50 bg-gray-950/90 backdrop-blur border-b border-gray-800 px-6 py-3 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-white tracking-tight">
        <span className="text-purple-400">🎵</span>
        Concert<span className="text-purple-400">Tix</span>
      </Link>

      <div className="flex items-center gap-3">
        {user ? (
          <>
            <Link
              to="/bookings"
              className="relative flex items-center gap-1.5 text-sm text-gray-300 hover:text-white transition px-3 py-1.5"
            >
              🎟️ My Tickets
              {bookingCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-purple-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {bookingCount}
                </span>
              )}
            </Link>
            <span className="hidden sm:block text-sm text-gray-400">
              Hi, <span className="text-white font-semibold">{user.name}</span>
            </span>
            <button
              onClick={handleLogout}
              className="text-sm bg-gray-800 hover:bg-gray-700 border border-gray-700 px-4 py-1.5 rounded-lg transition"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-sm text-gray-300 hover:text-white transition px-3 py-1.5">
              Log In
            </Link>
            <Link
              to="/signup"
              className="text-sm bg-purple-600 hover:bg-purple-500 px-4 py-1.5 rounded-lg font-semibold transition"
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
