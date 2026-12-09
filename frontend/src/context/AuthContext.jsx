import { createContext, useContext, useMemo, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)
const SESSION_KEY = 'instaloom:session'
const TOKEN_KEY = 'instaloom:token'

function readSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    return saved
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)

  const saveSession = (next) => {
    if (next) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(next))
      if (next.token) localStorage.setItem(TOKEN_KEY, next.token)
      else localStorage.removeItem(TOKEN_KEY)
    } else {
      localStorage.removeItem(SESSION_KEY)
      localStorage.removeItem(TOKEN_KEY)
    }
    setSession(next)
    return next
  }

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    return saveSession({ user: data.user, token: data.token })
  }

  const register = async (details) => {
    const { data } = await api.post('/auth/register', details)
    return saveSession({ user: data.user, token: data.token })
  }

  const logout = () => saveSession(null)
  const updateUser = (user) => {
    if (session) saveSession({ ...session, user })
  }

  const value = useMemo(() => ({
    user: session?.user || null,
    token: session?.token || '',
    login,
    register,
    logout,
    updateUser,
  }), [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
