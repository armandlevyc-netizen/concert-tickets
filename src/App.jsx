import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import EventDetail from './pages/EventDetail'
import StadiumMap from './pages/StadiumMap'
import Checkout from './pages/Checkout'
import Bookings from './pages/Bookings'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import TicketPolicies from './pages/TicketPolicies'
import TermsOfService from './pages/TermsOfService'

function Protected({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.isAdmin) return <Navigate to="/admin" replace />
  return children
}

function AdminProtected({ children }) {
  const { user } = useAuth()
  return user && user.isAdmin ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-950 text-white flex flex-col">
          <Navbar />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Navigate to="/" replace />} />
            <Route path="/event/:id" element={<EventDetail />} />
            <Route path="/event/:id/seats" element={<Protected><StadiumMap /></Protected>} />
            <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
            <Route path="/bookings" element={<Protected><Bookings /></Protected>} />
            <Route path="/profile" element={<Protected><Profile /></Protected>} />
            <Route path="/admin" element={<AdminProtected><AdminDashboard /></AdminProtected>} />
            <Route path="/ticket-policies" element={<TicketPolicies />} />
            <Route path="/terms" element={<TermsOfService />} />
          </Routes>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}
