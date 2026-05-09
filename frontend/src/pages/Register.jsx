import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { parseErrors } from '../utils/parseErrors'
import AuthBanner from '../components/auth/AuthBanner'
import FormField from '../components/auth/FormField'
import PasswordInput from '../components/auth/PasswordInput'
import Button from '../components/ui/Button'
import PasswordStrengthScale from '../components/auth/PasswordStrengthScale'
import { registerSchema } from '../utils/validation/registerValidation'
import * as yup from 'yup' 

export default function Register() {
  const [name, setName] = useState('')
  const [surname, setSurname] = useState('')
  const [email, setEmail] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [password, setPassword] = useState('')
  const [secondPassword, setSecondPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)

  const { register } = useAuth()
  const navigate = useNavigate()

  const TODAY = new Date().toISOString().split('T')[0]

  const handleSubmit = async (e) => {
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
      navigate('/profile')

    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const errors = {}
        error.inner.forEach((currError) => {
          if (!errors[currError.path]) {
            errors[currError.path] = currError.message
          }
        })
        setFieldErrors(errors)
      } else {
        const raw = error.response?.data?.message || error.response?.data?.error || ''
        if (raw.includes(':')) {
          setFieldErrors(parseErrors(raw))
        } else {
          setFieldErrors({ _global: raw || 'Ошибка при регистрации' })
        }
      }
    } finally {
      setIsLoading(false)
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
          <p className="text-gray-500 mb-8">Зарегистрируйте новый аккаунт</p>

          <form onSubmit={handleSubmit} className="space-y-5">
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
              onChange={(e)=>setSecondPassword(e.target.value)}
              error={fieldErrors.secondPassword}
            />

            <Button variant='main' className='w-full font-medium' size='large' type='submit' disabled={isLoading} >
              {isLoading ? "Подождите..." : "Зарегистрироваться"}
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