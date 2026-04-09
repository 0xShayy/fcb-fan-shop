import { createContext, useState, useContext } from 'react'
import { login as loginApi, register as registerApi } from '../services/authService'

const AuthContext = createContext(null)

function getInitialUser() {
  const token = localStorage.getItem('token')
  const savedUser = localStorage.getItem('user')
  if (token && savedUser) {
    return JSON.parse(savedUser)
  }
  return null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getInitialUser)
  const [loading, setLoading] = useState(false)

  const login = async (email, password) => {
    const data = await loginApi(email, password)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
    return data
  }

  const register = async (name, surname, dateOfBirth, email, password) => {
    await registerApi(name, surname, dateOfBirth, email, password)
    const data = await loginApi(email, password)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
    return data
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth должен использоваться внтури AuthProvider')
  }
  return context
}
