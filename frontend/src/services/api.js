import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const api = axios.create({
  baseURL: 'https://fcb-backup.onrender.com/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthEndpoint = error.config?.url?.includes('/auth/login') ||
                             error.config?.url?.includes('/auth/register')
      if (!isAuthEndpoint) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        const navigate = useNavigate();
        navigate('/login')
      }
    }
    return Promise.reject(error)
  }
)

export default api
