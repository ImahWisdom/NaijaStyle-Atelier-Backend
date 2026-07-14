import { createContext, useContext, useState, ReactNode } from 'react'

interface AdminUser {
  id: string
  name: string
  email: string
  role: string
}

interface AuthCtx {
  user: AdminUser | null
  token: string | null
  login: (token: string, user: AdminUser) => void
  logout: () => void
  isAdmin: boolean
}

const AuthContext = createContext<AuthCtx | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem('admin_token'))
  const [user, setUser] = useState<AdminUser | null>(() => {
    const u = localStorage.getItem('admin_user')
    return u ? JSON.parse(u) : null
  })

  const login = (token: string, user: AdminUser) => {
    localStorage.setItem('admin_token', token)
    localStorage.setItem('admin_user', JSON.stringify(user))
    setToken(token)
    setUser(user)
  }

  const logout = () => {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
