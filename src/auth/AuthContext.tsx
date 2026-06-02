import React, { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/client'

type User = {
  id: string
  username: string
  role: 'admin' | 'user'
}

type AuthContextType = {
  user: User | null
  token: string | null
  login: (token: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('loms_token'))
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    if (token) {
      // fetch user profile or decode from token
      // try to fetch /api/auth/me if available, otherwise assume token contains info
      api
        .get('/api/auth/me')
        .then((res) => setUser(res.data))
        .catch(() => {
          // fallback: try to decode token basic payload
          try {
            const payload = JSON.parse(atob(token.split('.')[1]))
            setUser({ id: payload.sub || payload.id, username: payload.username || payload.sub, role: payload.role || 'user' })
          } catch (e) {
            setUser(null)
          }
        })
    } else {
      setUser(null)
    }
  }, [token])

  const login = async (newToken: string) => {
    setToken(newToken)
    localStorage.setItem('loms_token', newToken)
    // fetch user will be triggered by effect
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('loms_token')
    window.location.href = '/login'
  }

  return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
