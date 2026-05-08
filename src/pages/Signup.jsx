import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { UserPlus, AlertCircle, Ticket, Mail, Lock, User, CheckSquare, Square } from 'lucide-react'

export default function Signup() {
  const { signup } = useAuth()
  const navigate   = useNavigate()
  const location   = useLocation()
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  const from      = location.state?.from
  const dateIndex = location.state?.dateIndex
  const stand     = location.state?.stand

  const handleSubmit = e => {
    e.preventDefault()
    if (!agreedToTerms) return setError('You must agree to the Terms & Conditions to create an account.')
    if (form.password.length < 6) return setError('Password must be at least 6 characters')
    const err = signup(form.name, form.email, form.password, form.username)
    if (err) return setError(err)
    if (from) navigate(from, { state: { dateIndex, stand } })
    else navigate('/')
  }

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 bg-gray-950 relative overflow-hidden pb-20">
      {/* Background gradients */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 mt-10">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/5 border border-white/10 mb-6 backdrop-blur-md shadow-2xl">
            <Ticket size={32} className="text-purple-400" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight mb-2">Create Account</h1>
          <p className="text-gray-400 font-medium">Join thousands of concert-goers</p>
        </div>

        <div className="bg-white/[0.02] rounded-3xl p-8 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-6 flex items-start gap-3">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <p className="font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              { key: 'name',     label: 'Full Name',       type: 'text',     placeholder: 'Juan dela Cruz', icon: User },
              { key: 'username', label: 'Username',        type: 'text',     placeholder: 'juan_dela_cruz', icon: User },
              { key: 'email',    label: 'Email Address',   type: 'email',    placeholder: 'you@example.com', icon: Mail },
              { key: 'password', label: 'Password',        type: 'password', placeholder: 'Min. 6 characters', icon: Lock },
            ].map(({ key, label, type, placeholder, icon: Icon }) => (
              <div key={key}>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">{label}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Icon size={18} className="text-gray-500" />
                  </div>
                  <input
                    type={type}
                    required
                    placeholder={placeholder}
                    value={form[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.03] transition-all duration-300"
                  />
                </div>
              </div>
            ))}
            {/* Terms & Conditions */}
            <button
              type="button"
              onClick={() => setAgreedToTerms(v => !v)}
              className="w-full flex items-start gap-3 p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition-colors text-left mt-1"
            >
              <div className={`mt-0.5 shrink-0 transition-colors ${agreedToTerms ? 'text-indigo-400' : 'text-gray-600'}`}>
                {agreedToTerms ? <CheckSquare size={18} /> : <Square size={18} />}
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                I agree to The Arena's{' '}
                <span className="text-indigo-400 font-bold">Terms & Conditions</span> and{' '}
                <span className="text-indigo-400 font-bold">Ticket Policies</span>, including the no-refund policy for voluntary cancellations, the 8-ticket-per-event limit, and the requirement to present a valid ID at the venue.
              </p>
            </button>

            <button
              type="submit"
              className="w-full bg-white text-black hover:bg-gray-100 py-4 rounded-xl font-black text-lg transition-all mt-4 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <UserPlus size={20} /> Create Account
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/10 text-center">
            <p className="text-gray-500 text-sm font-medium">
              Already have an account?{' '}
              <Link to="/login" className="text-white font-bold hover:text-purple-300 transition-colors">
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
