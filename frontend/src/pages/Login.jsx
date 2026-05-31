import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { parseErrors } from '../utils/parseErrors'
import AuthBanner from '../components/auth/AuthBanner'
import FormField from '../components/auth/FormField'
import PasswordInput from '../components/auth/PasswordInput'
import Button from '../components/ui/Button'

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
    <div className="min-h-screen flex flex-col md:flex-row">
      <div className="hidden md:flex md:w-1/2 shrink-0">
        <AuthBanner />
      </div>

      <div className="w-full md:w-1/2 flex items-center justify-center bg-gray-50 px-4 py-8 md:py-0">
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

            <div className="space-y-1.5">
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={fieldErrors.password}
              />

              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-fcb-blue hover:text-fcb-blue/80 hover:underline transition-colors"
                >
                  Забыли пароль?
                </Link>
              </div>
            </div>

            <div className="pt-3">
              <Button type="submit" size="large" className="w-full font-medium" variant='main'>
                Войти
              </Button>
            </div>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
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