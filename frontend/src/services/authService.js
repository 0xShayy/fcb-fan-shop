import api from './api'

export const login = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password })
  return data
}

export const register = async (name, surname, dateOfBirth, email, password) => {
  const { data } = await api.post('/auth/register', { name, surname, dateOfBirth, email, password })
  return data
}

export const verifyEmail = async(email, code) => {
  const {data} = await api.post('/auth/verify-email', {email, code})
  return data
}

export const getMe = async () => {
  const { data } = await api.get('/auth/me')
  return data
}

export const updateProfile = async (data) => {
  const { data: response } = await api.put('/auth/me', data)
  return response
}

