import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const { signup } = useAuth()
  const navigate   = useNavigate()
  const location   = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')

  const from      = location.state?.from
  const dateIndex = location.state?.dateIndex
  const stand     = location.state?.stand

  const handleSubmit = e => {
    e.preventDefault()
    if (form.password.length < 6) return setError('Password must be at least 6 characters')
    const err = signup(form.name, form.email, form.password)
    if (err) return setError(err)
    if (from) navigate(from, { state: { dateIndex, stand } })
    else navigate('/')
  }

  return (
    <div className="min-h-[calc(100vh-57px)] flex items-center justify-center px-4 bg-gray-950">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🎶</div>
          <h1 className="text-3xl font-extrabold text-white">Create Account</h1>
          <p className="text-gray-400 mt-1 text-sm">Join thousands of concert-goers</p>
        </div>

        <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 shadow-xl">
          {error && (
            <div className="bg-red-950 border border-red-800 text-red-400 text-sm rounded-xl px-4 py-3 mb-5 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              { key: 'name',     label: 'Full Name',       type: 'text',     placeholder: 'Juan dela Cruz' },
              { key: 'email',    label: 'Email Address',   type: 'email',    placeholder: 'you@example.com' },
              { key: 'password', label: 'Password',        type: 'password', placeholder: 'Min. 6 characters' },
            ].map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label className="text-sm font-medium text-gray-400 mb-1.5 block">{label}</label>
                <input
                  type={type}
                  required
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition"
                />
              </div>
            ))}
            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-500 py-3 rounded-xl font-bold text-white transition mt-1 shadow-lg shadow-purple-900/40"
            >
              Create Account
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-400 hover:text-purple-300 font-medium transition">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
