import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { parseErrors } from '../utils/parseErrors'
import AuthBanner from '../components/auth/AuthBanner'
import FormField from '../components/auth/FormField'
import PasswordInput from '../components/auth/PasswordInput'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFieldErrors({})

    try {
      await login(email, password)
      navigate('/profile')
    } catch (err) {
      const raw = err.response?.data?.message || err.response?.data?.error || ''
      if (raw.includes(':')) {
        setFieldErrors(parseErrors(raw))
      } else {
        setFieldErrors({ _global: raw || 'Ошибка при входе' })
      }
    }
  }

  return (
    <div className="min-h-screen flex">
      <AuthBanner />

      <div className="w-1/2 flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md">

          <Link to="/" className="inline-block text-sm text-gray-400 hover:text-fcb-blue mb-6 transition-colors">
            ← На главную
          </Link>

          <h2 className="text-2xl font-bold text-gray-900 mb-1">Добро пожаловать</h2>
          <p className="text-gray-500 mb-8">Войдите в свой аккаунт</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {fieldErrors._global && (
              <div className="bg-red-50 border border-red-200 text-fcb-red text-sm p-3 rounded">
                {fieldErrors._global}
              </div>
            )}

            <FormField
              id="email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              placeholder="example@example.com"
            />

            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
            />

            <button
              type="submit"
              className="w-full bg-fcb-blue text-white py-2.5 rounded-lg font-medium hover:bg-fcb-dark-blue transition-colors"
            >
              Войти
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-8">
            Нет аккаунта?{' '}
            <Link to="/register" className="text-fcb-blue font-medium hover:underline">
              Зарегистрироваться
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
