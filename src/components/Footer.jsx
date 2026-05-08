import { Music } from 'lucide-react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

export default function Footer() {
  const navigate = useNavigate()
  const location = useLocation()

  const scrollToSection = (sectionId) => {
    const targetHash = `#${sectionId}`
    if (location.pathname !== '/' || location.hash !== targetHash) {
      navigate(`/${targetHash}`)
      return
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <footer className="bg-gray-950 border-t border-white/5 py-12 px-6 mt-auto">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="col-span-1 md:col-span-1">
          <Link to="/" className="flex items-center gap-2 group mb-4">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl group-hover:scale-105 transition-transform">
              <Music size={18} className="text-white" />
            </div>
            <span className="text-xl font-black tracking-tight text-white">
              The <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Arena</span>
            </span>
          </Link>
          <p className="text-gray-500 text-sm font-medium">
            Your premium destination for world-class live events and concert experiences in the Philippines.
          </p>
        </div>

        <div>
          <h3 className="text-white font-bold mb-4">Explore</h3>
          <ul className="space-y-2 text-sm text-gray-500 font-medium">
            <li>
              <button onClick={() => scrollToSection('upcoming-events')} className="hover:text-indigo-400 transition-colors text-left">
                Upcoming Events
              </button>
            </li>
            <li>
              <button onClick={() => scrollToSection('past-events')} className="hover:text-indigo-400 transition-colors text-left">
                Past Events
              </button>
            </li>
            <li>
              <button onClick={() => scrollToSection('venues')} className="hover:text-indigo-400 transition-colors text-left">
                Venues
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-bold mb-4">Support</h3>
          <ul className="space-y-2 text-sm text-gray-500 font-medium">
            <li><span className="hover:text-indigo-400 transition-colors cursor-pointer">Help Center</span></li>
            <li>
              <Link to="/ticket-policies" className="hover:text-indigo-400 transition-colors">Ticket Policies</Link>
            </li>
            <li><span className="hover:text-indigo-400 transition-colors cursor-pointer">Contact Us</span></li>
          </ul>
        </div>

        <div>
          <h3 className="text-white font-bold mb-4">Legal</h3>
          <ul className="space-y-2 text-sm text-gray-500 font-medium">
            <li>
              <Link to="/terms" className="hover:text-indigo-400 transition-colors">Terms of Service</Link>
            </li>
            <li><span className="hover:text-indigo-400 transition-colors cursor-pointer">Privacy Policy</span></li>
            <li><span className="hover:text-indigo-400 transition-colors cursor-pointer">Cookie Policy</span></li>
          </ul>
        </div>
      </div>
      <div className="max-w-[1400px] mx-auto mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-600 font-medium">
        <p>&copy; {new Date().getFullYear()} The Arena Ticketing. All rights reserved.</p>
        <div className="flex gap-4">
          <span className="hover:text-white cursor-pointer transition-colors">Twitter</span>
          <span className="hover:text-white cursor-pointer transition-colors">Instagram</span>
          <span className="hover:text-white cursor-pointer transition-colors">Facebook</span>
        </div>
      </div>
    </footer>
  )
}
