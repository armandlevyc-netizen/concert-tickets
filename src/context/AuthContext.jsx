import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('ct_user')
    return saved ? JSON.parse(saved) : null
  })

  const signup = (name, email, password) => {
    const users = JSON.parse(localStorage.getItem('ct_users') || '[]')
    if (users.find(u => u.email === email)) return 'Email already registered'
    const newUser = { name, email, password }
    localStorage.setItem('ct_users', JSON.stringify([...users, newUser]))
    const session = { name, email }
    localStorage.setItem('ct_user', JSON.stringify(session))
    setUser(session)
    return null
  }

  const login = (email, password) => {
    const users = JSON.parse(localStorage.getItem('ct_users') || '[]')
    const found = users.find(u => u.email === email && u.password === password)
    if (!found) return 'Invalid email or password'
    const session = { name: found.name, email }
    localStorage.setItem('ct_user', JSON.stringify(session))
    setUser(session)
    return null
  }

  const logout = () => {
    localStorage.removeItem('ct_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
