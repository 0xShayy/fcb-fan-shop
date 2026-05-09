import { createContext, useState, useContext } from 'react'
import { login as loginApi, register as registerApi, verifyEmail as verifyEmailApi, getMe } from '../services/authService'

const AuthContext = createContext(null)

function initializeAuth() {
  const token = localStorage.getItem('token')
  const storedUser = localStorage.getItem('user')

  if (token && storedUser) {
    try {
      return JSON.parse(storedUser)
    } catch {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  }
  return null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(initializeAuth)

  const updateUser = (newData) => {
    setUser((prev) => ({ ...prev, ...newData }))
  }

  const login = async (email, password) => {
    const data = await loginApi(email, password)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setUser(data.user)
    return data
  }

  const register = async (name, surname, dateOfBirth, email, password) => {
    const response = await registerApi(name, surname, dateOfBirth, email, password)
    return response
  }


  const verifyEmail = async (email, code) => {
    const data = await verifyEmailApi(email, code)

    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    setTimeout(() => {
      setUser(data.user)
    }, 3000)
    return data
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, updateUser, login, register, verifyEmail, logout }}>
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
