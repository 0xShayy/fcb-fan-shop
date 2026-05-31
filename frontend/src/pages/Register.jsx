import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthBanner from '../components/auth/AuthBanner'
import FormField from '../components/auth/FormField'
import PasswordInput from '../components/auth/PasswordInput'
import Button from '../components/ui/Button'
import PasswordStrengthScale from '../components/auth/PasswordStrengthScale'
import { registerSchema } from '../utils/validation/registerValidation'
import * as yup from 'yup'
import InlineSpinner from '../components/ui/InlineSpinner'

export default function Register() {
  const [name, setName] = useState('')
  const [surname, setSurname] = useState('')
  const [email, setEmail] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [password, setPassword] = useState('')
  const [secondPassword, setSecondPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const [isCodeSent, setIsCodeSent] = useState(false)
  const [verificationCode, setVerificationCode] = useState('')
  const [verificationError, setVerificationError] = useState('')

  const [isLoading, setIsLoading] = useState(false)

  const [successMessage, setSuccessMessage] = useState('')

  const { register, verifyEmail } = useAuth()
  const navigate = useNavigate()

  const TODAY = new Date().toISOString().split('T')[0]

  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    if (isLoading) return

    setFieldErrors({})
    setIsLoading(true)

    const formData = {
      name,
      surname,
      email,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      password,
      secondPassword
    }

    try {
      await registerSchema.validate(formData, { abortEarly: false })
      await register(name, surname, dateOfBirth, email, password)
      setIsCodeSent(true)
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors = {}
        error.inner.forEach((currError) => {
          if (!errors[currError.path]) errors[currError.path] = currError.message
        })
        setFieldErrors(errors)
      } else {
        const raw = error.response?.data?.message || error.response?.data?.error || ''
        setFieldErrors({ _global: raw || 'Ошибка при регистрации' })
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifySubmit = async (e) => {
    e.preventDefault()
    if (isLoading) return

    setVerificationError('')
    setIsLoading(true)

    try {
      await verifyEmail(email, verificationCode)
      setSuccessMessage('Аккаунт успешно подтвержден! Перенаправляем в профиль...')
      
      setTimeout(() => {
        navigate('/profile')
      }, 3000)

    } catch (error) {
      const serverMessage = error.response?.data?.message || error.response?.data?.error
      setVerificationError(serverMessage || 'Неверный или просроченный код')
      setIsLoading(false) 
    }
  }

  if (isCodeSent) {
    return (
      <div className="min-h-screen flex flex-col md:flex-row">
        <div className="hidden md:flex md:w-1/2">
          <AuthBanner />
        </div>
        
        <div className="w-full md:w-1/2 flex items-center justify-center bg-gray-50 px-4 py-8 md:py-0">
          <div className="w-full max-w-md">
            {!successMessage && (
              <button 
                onClick={() => {
                  setVerificationError('')
                  setFieldErrors({})
                  setIsCodeSent(false)
                }} 
                className="inline-block text-sm text-gray-400 hover:text-fcb-blue mb-6 transition-colors cursor-pointer"
              >
                ← Назад к регистрации
              </button>
            )}

            <h2 className="text-2xl font-bold text-gray-900 mb-1">Подтвердите Email</h2>
            <p className="text-gray-500 mb-8 text-sm md:text-base">
              Мы отправили письмо с кодом подтверждения на почту <strong className="text-gray-700">{email}</strong>.
            </p>

            {successMessage ? (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-4 rounded shadow-sm">
                {successMessage}
              </div>
            ) : (
              <form onSubmit={handleVerifySubmit} className="space-y-5">
                {verificationError && (
                  <div className="bg-red-50 border border-red-200 text-fcb-red text-sm p-3 rounded">
                    {verificationError}
                  </div>
                )}

                <FormField
                  id="code"
                  label="Код подтверждения"
                  value={verificationCode}
                  onChange={(e) => {
                    setVerificationCode(e.target.value.trim())
                    setVerificationError('')
                  }}
                  placeholder="Например: 5742"
                  maxLength={6}
                  required
                />

                <Button variant='main' className='w-full font-medium' size='large' type='submit' disabled={isLoading}>
                  {isLoading ? <InlineSpinner/> : "Подтвердить и войти"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <div className="hidden md:flex md:w-1/2">
        <AuthBanner />
      </div>

      <div className="w-full md:w-1/2 flex items-center justify-center bg-gray-50 px-4 py-8 md:py-8 overflow-y-auto">
        <div className="w-full max-w-md">

          <Link to="/" className="inline-block text-sm text-gray-400 hover:text-fcb-blue mb-6 transition-colors">
            ← На главную
          </Link>

          <h2 className="text-2xl font-bold text-gray-900 mb-1">Добро пожаловать</h2>
          <p className="text-gray-500 mb-8">Зарегистрируйте новый аккаунт</p>

          <form onSubmit={handleRegisterSubmit} className="space-y-5">
            {fieldErrors._global && (
              <div className="bg-red-50 border border-red-200 text-fcb-red text-sm p-3 rounded">
                {fieldErrors._global}
              </div>
            )}

            <FormField
              id="name"
              label="Имя"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={fieldErrors.name}
              placeholder="Иван"
            />

            <FormField
              id="surname"
              label="Фамилия"
              value={surname}
              onChange={(e) => setSurname(e.target.value)}
              error={fieldErrors.surname}
              placeholder="Иванов"
            />

            <FormField
              id="email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              placeholder="example@example.com"
            />

            <FormField
              id="dateOfBirth"
              label="Дата рождения"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              error={fieldErrors.dateOfBirth}
              max={TODAY}
              required
            />

            <div>
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={fieldErrors.password}
              />
              <PasswordStrengthScale password={password} />
            </div>

            <PasswordInput
              label='Подтвердите пароль'
              value={secondPassword}
              onChange={(e) => setSecondPassword(e.target.value)}
              error={fieldErrors.secondPassword}
            />

            <Button variant='main' className='w-full font-medium' size='large' type='submit' disabled={isLoading}>
              {isLoading ? <InlineSpinner/> : "Зарегистрироваться"}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-8">
            Уже есть аккаунт?{' '}
            <Link to="/login" className="text-fcb-blue font-medium hover:underline">
              Войти
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}