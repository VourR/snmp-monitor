import { createContext, useContext, useState, useEffect } from 'react'
import { login as loginApi, logout as logoutApi, getCurrentUser } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    if (token) {
      fetchCurrentUser()
    } else {
      setLoading(false)
    }
  }, [token])

  const fetchCurrentUser = async () => {
    try {
      const res = await getCurrentUser()
      if (res.data.success) {
        setUser(res.data.data)
      }
    } catch (error) {
      console.error('Get user failed:', error)
      handleLogout()
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = async (username, password) => {
    const res = await loginApi(username, password)
    if (res.data.success) {
      const { token, user } = res.data.data
      setToken(token)
      setUser(user)
      localStorage.setItem('token', token)
      return true
    }
    return false
  }

  const handleLogout = async () => {
    try {
      await logoutApi()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setToken(null)
      setUser(null)
      localStorage.removeItem('token')
    }
  }

  const value = {
    user,
    loading,
    login: handleLogin,
    logout: handleLogout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin'
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}