import { useState } from 'react'
import { Dialog, Transition, TransitionChild, DialogPanel, DialogTitle } from '@headlessui/react'
import { X } from 'lucide-react'
import { requestEmailChange, verifyEmailChange } from '../../services/authService'
import { parseErrors } from '../../utils/parseErrors'
import { emailChangeSchema } from '../../utils/validation/profileChangeValidation.js'
import FormField from '../auth/FormField'
import Button from '../ui/Button'
import * as yup from 'yup'
import { toast } from 'react-toastify';

export default function EmailChangeModal({ isOpen, onClose, onSuccess }) {
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState({}) // Используем 'error' и 'setError'
    const [email, setEmail] = useState('')
    const [code, setCode] = useState('')

    const handleClose = () => {
        setStep(1)
        setError({})
        setEmail('')
        setCode('')
        onClose()
    }

    const handleRequest = async (e) => {
        e.preventDefault()
        if (loading) return
        setLoading(true)
        setError({})
        
        try {
            await emailChangeSchema.validate({ email }, { abortEarly: false })
            await requestEmailChange(email)
            toast.success('Код подтверждения отправлен на почту')
            setStep(2)
        } catch (err) {
            if (err instanceof yup.ValidationError) {
                const errors = {}
                err.inner.forEach((currError) => {
                    // Гарантируем, что если yup валидирует 'email', то и ключ будет 'email'
                    if (!errors[currError.path]) errors[currError.path] = currError.message
                })
                setError(errors)
            } else {
                const raw = err.response?.data?.message || err.response?.data?.error || ''
                
                if (raw.includes(':')) {
                    // Исправлено: заменено setFieldErrors на setError
                    setError(parseErrors(raw)) 
                } else {
                    // Исправлено: заменено setFieldErrors на setError
                    setError({ _global: raw || 'Ошибка' })
                    toast.error(raw || 'Ошибка') 
                }
            }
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
            const { token, updatedUser } = await verifyEmailChange(email, code)
            if (token) localStorage.setItem('token', token)
            if (updatedUser) {
                localStorage.setItem('user', JSON.stringify(updatedUser))
                onSuccess(updatedUser)
            }
            toast.success('Email успешно изменён')
            handleClose()
        } catch (err) {
            const raw = err.response?.data?.message || err.response?.data?.error || 'Ошибка'
            if (raw.includes(':')) {
                setError(parseErrors(raw))
            } else {
                setError({ _global: raw })
                toast.error(raw)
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
                                Изменение адреса почты
                            </DialogTitle>

                            {/* Глобальная ошибка сверху формы */}
                            {error._global && (
                                <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg mb-4 font-medium">
                                    {error._global}
                                </div>
                            )}

                            {step === 1 ? (
                                <form onSubmit={handleRequest} className="space-y-4">
                                    <FormField
                                        id="email" // Изменено с newEmail на email для соответствия с parseErrors
                                        label="Новый Email"
                                        value={email}
                                        onChange={e => { 
                                            setEmail(e.target.value.trim()); 
                                            clearFieldError('email'); 
                                        }}
                                        error={error.email}
                                        placeholder="example@mail.com"
                                    />

                                    <div className="flex gap-3 pt-2 justify-end">
                                        <Button type="button" variant="ghost" onClick={handleClose}>Отмена</Button>
                                        <Button type="submit" variant="main" disabled={loading}>
                                            {loading ? 'Отправка...' : 'Получить код'}
                                        </Button>
                                    </div>
                                </form>
                            ) : (
                                <form onSubmit={handleVerify} className="space-y-4">
                                    <p className="text-sm font-medium text-green-600 bg-green-50 p-2 rounded-lg">
                                        Код подтверждения отправлен на {email}
                                    </p>
                                    <FormField
                                        id="emailCode" 
                                        label="Код из письма" 
                                        value={code}
                                        onChange={e => { setCode(e.target.value.trim()); clearFieldError('code'); }}
                                        error={error.code} 
                                        placeholder="Введите код" 
                                        maxLength={6}
                                    />
                                    <div className="flex gap-3 pt-2 justify-end">
                                        <Button type="button" variant="ghost" onClick={() => { setStep(1); setError({}); }}>Назад</Button>
                                        <Button type="submit" variant="main" disabled={loading}>
                                            {loading ? 'Проверка...' : 'Подтвердить'}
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