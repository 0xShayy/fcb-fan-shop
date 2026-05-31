import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { forgotPassword as forgotPasswordApi, resetPassword as resetPasswordApi } from '../services/authService'
import AuthBanner from '../components/auth/AuthBanner'
import FormField from '../components/auth/FormField'
import PasswordInput from '../components/auth/PasswordInput'
import Button from '../components/ui/Button'
import PasswordStrengthScale from '../components/auth/PasswordStrengthScale'
import InlineSpinner from '../components/ui/InlineSpinner'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  
  const [isCodeSent, setIsCodeSent] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const navigate = useNavigate()

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      await forgotPasswordApi(email)
      setIsCodeSent(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Произошла ошибка. Проверьте Email.')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordResetSubmit = async (e) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      setError('Пароли не совпадают')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      await resetPasswordApi(email, code, newPassword)
      setSuccessMessage('Пароль успешно изменен! Перенаправляем на вход...')
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Неверный или просроченный код')
    } finally {
      setIsLoading(false)
    }
  }

  if (isCodeSent) {
    return (
      <div className="min-h-screen flex">
        <AuthBanner />
        <div className="w-1/2 flex items-center justify-center bg-gray-50 px-4">
          <div className="w-full max-w-md">
            <button 
              onClick={() => {
                setError('')
                setIsCodeSent(false)
              }} 
              className="text-sm text-gray-400 hover:text-fcb-blue mb-6 transition-colors"
            >
              ← Назад
            </button>

            <h2 className="text-2xl font-bold text-gray-900 mb-1">Придумайте новый пароль</h2>
            <p className="text-gray-500 mb-6">Код отправлен на <strong className="text-gray-700">{email}</strong></p>

            {successMessage ? (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded mb-4">
                {successMessage}
              </div>
            ) : (
              <form onSubmit={handlePasswordResetSubmit} className="space-y-5">
                {error && <div className="bg-red-50 border border-red-200 text-fcb-red text-sm p-3 rounded">{error}</div>}

                <FormField
                  id="code"
                  label="Код из письма"
                  value={code}
                  onChange={(e) => { setCode(e.target.value.trim()); setError(''); }}
                  placeholder="1234"
                  maxLength={4}
                  required
                />

                <div>
                  <PasswordInput
                    label="Новый пароль"
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setError(''); }}
                  />
                  <PasswordStrengthScale password={newPassword} />
                </div>

                <PasswordInput
                  label="Подтвердите новый пароль"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }}
                />

                <Button variant='main' className='w-full font-medium' size='large' type='submit' disabled={isLoading}>
                  {isLoading ? 'Сохранение...' : 'Обновить пароль'}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      <AuthBanner />
      <div className="w-1/2 flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md">
          <Link to="/login" className="text-sm text-gray-400 hover:text-fcb-blue mb-6 inline-block transition-colors">
            ← К входу в аккаунт
          </Link>

          <h2 className="text-2xl font-bold text-gray-900 mb-1">Восстановление пароля</h2>
          <p className="text-gray-500 mb-8">Введите Email, указанный при регистрации, и мы отправим код для сброса.</p>

          <form onSubmit={handleEmailSubmit} className="space-y-5">
            {error && <div className="bg-red-50 border border-red-200 text-fcb-red text-sm p-3 rounded">{error}</div>}

            <FormField
              id="email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              placeholder="example@example.com"
              required
            />

            <Button variant='main' className='w-full font-medium' size='large' type='submit' disabled={isLoading}>
              {isLoading ? <InlineSpinner/> : 'Получить код'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}