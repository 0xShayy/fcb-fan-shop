import { useState } from "react";
import {useAuth} from '../context/AuthContext'
import {useNavigate, Link} from 'react-router-dom'
import logo from '../assets/logo.svg'
import {Eye, EyeOff} from 'lucide-react'

export default function Register()
{
    const [email, setEmail] = useState('');
    const [name, setName] = useState('')
    const [password, setPassword] = useState('')
    const {register} = useAuth();
    const navigate = useNavigate();

    const [fieldErrors, setFieldErrors] = useState({})

    const [passwordVisible, setPasswordVisible] = useState(false);
    const [surname, setSurname] = useState('')
    const [dateOfBirth, setDateOfBirth] = useState('')

  const parseErrors = (raw) => {
    const errors = {}
    const parts = raw.split(';')
    parts.forEach(part => {
      const [key, ...rest] = part.split(':')
      const trimmedKey = key.trim()
      const message = rest.join(':').trim()
      if (trimmedKey && message) {
        errors[trimmedKey] = message
      }
    })
    return errors
  }

    const handleSubmit = async (e) =>{
        e.preventDefault();

        try {
            await register(name, surname, dateOfBirth, email, password)
            navigate('/profile')
        } catch(error)
        {
            const raw = error.response?.data?.message || error.response?.data?.error || ''
            if (raw.includes(':'))
            {
                setFieldErrors(parseErrors(raw))
            }
            else
            {
                setFieldErrors({_global:raw || 'Ошибка при регистрации'})
            }
        }
    }

    return (
        <div className="min-h-screen flex">
      <div className="flex w-1/2 bg-gradient-to-br from-fcb-blue via-fcb-blue to-fcb-red items-center justify-center relative overflow-hidden">
        <div className="text-center text-white relative z-10">
          <div className="mb-6">
            <img src={logo} alt="FCB" className="w-28 h-28 mx-auto" />
          </div>
          <h1 className="text-4xl font-bold mb-2">Barça Store</h1>
          <p className="text-lg text-white/70">Més que un club</p>
          <div className="mt-8 flex gap-2 justify-center">
            <div className="w-12 h-1 bg-fcb-gold rounded"></div>
            <div className="w-4 h-1 bg-fcb-red rounded"></div>
            <div className="w-4 h-1 bg-fcb-blue rounded border border-white/30"></div>
          </div>
        </div>
      </div>

       <div className="w-1/2 flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md">

          <Link to="/" className="inline-block text-sm text-gray-400 hover:text-fcb-blue mb-6 transition-colors">
            ← На главную
          </Link>

          <h2 className="text-2xl font-bold text-gray-900 mb-1">Добро пожаловать</h2>
          <p className="text-gray-500 mb-8">Зарегистрируйте новый аккаунт </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {fieldErrors._global && (
              <div className="bg-red-50 border border-red-200 text-fcb-red text-sm p-3 rounded">
                {fieldErrors._global}
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Имя
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); if (fieldErrors.name) setFieldErrors(prev => ({...prev, name: null})) }}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fcb-blue focus:border-transparent bg-white ${fieldErrors.name ? 'border-fcb-red' : 'border-gray-300'}`}
                placeholder="Иван"
              />
              {fieldErrors.name && (
                <p className="text-fcb-red text-xs mt-1">{fieldErrors.name}</p>
              )}
            </div>  

            <div>
              <label htmlFor="surname" className="block text-sm font-medium text-gray-700 mb-1">
                Фамилия
              </label>
              <input
                id="surname"
                type="text"
                value={surname}
                onChange={(e) => { setSurname(e.target.value); if (fieldErrors.surname) setFieldErrors(prev => ({...prev, surname: null})) }}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fcb-blue focus:border-transparent bg-white ${fieldErrors.surname ? 'border-fcb-red' : 'border-gray-300'}`}
                placeholder="Иванов"
              />
              {fieldErrors.surname && (
                <p className="text-fcb-red text-xs mt-1">{fieldErrors.surname}</p>
              )}
            </div> 

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (fieldErrors.email) setFieldErrors(prev => ({...prev, email: null})) }}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fcb-blue focus:border-transparent bg-white ${fieldErrors.email ? 'border-fcb-red' : 'border-gray-300'}`}
                placeholder="example@example.com"
              />
              {fieldErrors.email && (
                <p className="text-fcb-red text-xs mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700 mb-1">
                Дата рождения
              </label>
              <input
                id="dateOfBirth"
                type="date"
                value={dateOfBirth}
                max={new Date(new Date().setFullYear(new Date().getFullYear())).toISOString().split('T')[0]}
                required
                onChange={(e) => { setDateOfBirth(e.target.value); if (fieldErrors.dateOfBirth) setFieldErrors(prev => ({...prev, dateOfBirth: null})) }}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fcb-blue focus:border-transparent bg-white ${fieldErrors.dateOfBirth ? 'border-fcb-red' : 'border-gray-300'}`}
              />
              {fieldErrors.dateOfBirth && (
                <p className="text-fcb-red text-xs mt-1">{fieldErrors.dateOfBirth}</p>
              )}
            </div>

            <div>
            <div className='relative'>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Пароль
              </label>
              <input
                id="password"
                type={passwordVisible?"text":"password"}
                value={password}
                onChange={(e) => { setPassword(e.target.value); if (fieldErrors.password) setFieldErrors(prev => ({...prev, password: null})) }}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fcb-blue focus:border-transparent bg-white ${fieldErrors.password ? 'border-fcb-red' : 'border-gray-300'}`}
                placeholder="Введите пароль"
              />
              <button type="button" onClick={()=>{setPasswordVisible(!passwordVisible)}}
              className="absolute right-2 top-1/2 text-gray-500 hover:text-gray-700">
                {passwordVisible?<Eye size={20}/>:<EyeOff size={20}/>}
              </button>
            </div>
              {fieldErrors.password && (
                <p className="text-fcb-red text-xs mt-1">{fieldErrors.password}</p>
              )}
     </div>
            <button
              type="submit"
              className="w-full bg-fcb-blue text-white py-2.5 rounded-lg font-medium hover:bg-fcb-dark-blue transition-colors"
            >
              Зарегистрироваться
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-8">
            Уже есть аккаунт? {' '}
            <Link to="/login" className="text-fcb-blue font-medium hover:underline">
              Войти
            </Link>
          </p>
        </div>
      </div>
    </div>
    )
}