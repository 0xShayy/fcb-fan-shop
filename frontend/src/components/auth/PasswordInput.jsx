import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function PasswordInput({ value, onChange, error, label='Пароль' }) {
  const [visible, setVisible] = useState(false)

  return (
    <div>
      <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <div className="relative">
        <input
          id="password"
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-fcb-blue focus:border-transparent bg-white ${error ? 'border-fcb-red' : 'border-gray-300'}`}
          placeholder="Введите пароль"
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
        >
          {visible ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
      </div>
      {error && (
        <p className="text-fcb-red text-xs mt-1">{error}</p>
      )}
    </div>
  )
}
