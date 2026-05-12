import { useState } from 'react'
import { Dialog, Transition, TransitionChild, DialogPanel, DialogTitle } from '@headlessui/react'
import { X } from 'lucide-react'
import { requestPasswordChange, verifyPasswordChange } from '../../services/authService'
import { parseErrors } from '../../utils/parseErrors'
import { passwordChangeSchema } from '../../utils/validation/profileChangeValidation.js'
import FormField from '../auth/FormField'
import PasswordInput from '../auth/PasswordInput'
import PasswordStrengthScale from '../auth/PasswordStrengthScale'
import Button from '../ui/Button'
import * as yup from 'yup'
import { toast } from 'react-toastify';

export default function PasswordChangeModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState({})
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [code, setCode] = useState('')

  const handleClose = () => {
    setStep(1)
    setError({})
    setCurrentPassword('')
    setNewPassword('')
    setCode('')
    onClose()
  }

  const handleRequest = async (e) => {
    e.preventDefault()
    if (loading) return

    setLoading(true)
    setError({})
    try {
      await requestPasswordChange()
      setStep(2)
    } catch (err) {
      const raw = err.response?.data?.message || err.response?.data?.error || 'Ошибка'
      setError(raw.includes(':') ? parseErrors(raw) : { _global: raw })
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setError({})

    try {
      await passwordChangeSchema.validate({ currentPassword, newPassword }, { abortEarly: false })
      await verifyPasswordChange(currentPassword, newPassword, code)
      toast.success('Пароль успешно изменён') 
      handleClose()
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        const errors = {}
        err.inner.forEach((currError) => {
          if (!errors[currError.path]) errors[currError.path] = currError.message
        })
        setError(errors)
      } else {
        const raw = err.response?.data?.message || err.response?.data?.error || 'Ошибка'
        toast.error(raw) 
        setError(raw.includes(':') ? parseErrors(raw) : { _global: raw })
      }
    } finally {
      setLoading(false)
    }
  }

  const clearFieldError = (field) => {
    setError(prev => {
      const copy = { ...prev }
      delete copy[field]
      delete copy._global
      return copy
    })
  }

  return (
    <Transition show={isOpen}>
      <Dialog onClose={handleClose} className="relative z-50">
        <TransitionChild
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
        </TransitionChild>

        <div className="fixed inset-0 flex w-screen items-center justify-center p-4">
          <TransitionChild
            enter="ease-out duration-200"
            enterFrom="opacity-0 scale-95 translate-y-4"
            enterTo="opacity-100 scale-100 translate-y-0"
            leave="ease-in duration-150"
            leaveFrom="opacity-100 scale-100 translate-y-0"
            leaveTo="opacity-0 scale-95 translate-y-4"
          >
            <DialogPanel className="max-w-md w-full rounded-xl bg-white p-6 shadow-xl border border-gray-100 relative">
              <button
                onClick={handleClose}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>

              <DialogTitle className="text-lg font-semibold text-gray-900 mb-4">
                Изменение пароля
              </DialogTitle>

              {error._global && (
                <div className="bg-red-50 border border-red-200 text-fcb-red text-sm p-3 rounded mb-4">
                  {error._global}
                </div>
              )}

              {step === 1 ? (
                <form onSubmit={handleRequest} className="space-y-4">
                  <p className="text-sm text-gray-500">
                    Для начала процесса смены пароля запросите код подтверждения на ваш текущий email.
                  </p>
                  <div className="flex gap-3 pt-2 justify-end">
                    <Button type="button" variant="ghost" onClick={handleClose}>Отмена</Button>
                    <Button type="submit" variant="main" disabled={loading}>
                      {loading ? 'Отправка...' : 'Получить код'}
                    </Button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleVerify} className="space-y-4">
                  <p className="text-sm text-gray-500 font-medium text-green-600">
                    Код отправлен на вашу текущую почту.
                  </p>

                  <PasswordInput
                    label="Текущий пароль" value={currentPassword}
                    onChange={e => { setCurrentPassword(e.target.value); clearFieldError('currentPassword'); }}
                    error={error.currentPassword} placeholder="••••••••"
                  />

                  <div>
                    <PasswordInput
                      label="Новый пароль" value={newPassword}
                      onChange={e => { setNewPassword(e.target.value); clearFieldError('newPassword'); }}
                      error={error.newPassword} placeholder="Минимум 8 символов"
                    />

                    <PasswordStrengthScale password={newPassword} />
                  </div>

                  <FormField
                    id="passCode" label="Код подтверждения" value={code}
                    onChange={e => { setCode(e.target.value.trim()); clearFieldError('code'); }}
                    error={error.code} placeholder="Введите код" maxLength={6}
                  />

                  <div className="flex gap-3 pt-2 justify-end">
                    <Button type="button" variant="ghost" onClick={() => { setStep(1); setError({}); }}>Назад</Button>
                    <Button type="submit" variant="main" disabled={loading}>
                      {loading ? 'Сохранение...' : 'Изменить пароль'}
                    </Button>
                  </div>
                </form>
              )}
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  )
}