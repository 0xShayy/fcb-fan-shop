import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { updateProfile } from '../../services/authService'
import { parseErrors } from '../../utils/parseErrors'
import FormField from '../auth/FormField'
import { PencilLine } from 'lucide-react'

function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

const initialForm = (user) => ({
  name: user.name ?? '',
  surname: user.surname ?? '',
  dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
})

export default function UserInformation() {
  const { user, updateUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [form, setForm] = useState(() => initialForm(user))

  if (!user) return null

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    setFieldErrors({})
  }

  const handleSave = async () => {
    setFieldErrors({})
    setSaving(true)

    try {
      const { user: updated } = await updateProfile(form)
      localStorage.setItem('user', JSON.stringify(updated))
      updateUser(updated)
      setEditing(false)
    } catch (err) {
      const raw = err.response?.data?.message || err.response?.data?.error || ''
      if (raw.includes(':')) {
        setFieldErrors(parseErrors(raw))
      } else {
        setFieldErrors({ _global: raw || 'Ошибка при сохранении' })
      }
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setEditing(false)
    setFieldErrors({})
    setForm(initialForm(user))
  }

  if (editing) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Редактирование профиля</h2>

        <div className="space-y-5 max-w-md">
          {fieldErrors._global && (
            <div className="bg-red-50 border border-red-200 text-fcb-red text-sm p-3 rounded">
              {fieldErrors._global}
            </div>
          )}

          <FormField
            id="name"
            label="Имя"
            value={form.name}
            onChange={handleChange('name')}
            error={fieldErrors.name}
            placeholder="Ваше имя"
          />

          <FormField
            id="surname"
            label="Фамилия"
            value={form.surname}
            onChange={handleChange('surname')}
            error={fieldErrors.surname}
            placeholder="Ваша фамилия"
          />

          <FormField
            id="dateOfBirth"
            label="Дата рождения"
            type="date"
            value={form.dateOfBirth}
            onChange={handleChange('dateOfBirth')}
            error={fieldErrors.dateOfBirth}
          />

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-fcb-blue text-white px-6 py-2.5 rounded-lg font-medium hover:bg-fcb-dark-blue transition-colors disabled:opacity-50"
            >
              {saving ? 'Сохранение...' : 'Сохранить'}
            </button>
            <button
              onClick={handleCancel}
              className="text-gray-500 hover:text-gray-700 px-4 py-2.5 rounded-lg font-medium transition-colors"
            >
              Отмена
            </button>
          </div>
        </div>
      </div>
    )
  }

  const fields = [
    { label: 'ID', value: user.id.toString() },
    { label: 'Имя', value: user.name },
    { label: 'Фамилия', value: user.surname },
    { label: 'Email', value: user.email },
    { label: 'Дата рождения', value: formatDate(user.dateOfBirth) },
    { label: 'Дата регистрации', value: formatDate(user.createdAt) },
  ]

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Информация о профиле</h2>
        <button
          onClick={()=>setEditing(true)}
          className="flex items-center gap-2 text-sm text-fcb-blue hover:text-fcb-blue cursor-pointer hover:bg-fcb-light-blue/12 px-4 py-2 rounded-lg transition-colors"
        >
          <PencilLine size={18} />
          Редактировать
        </button>
      
      </div>

      <dl className="divide-y divide-gray-300">
        {fields.map(({ label, value }) => (
          <div key={label} className="flex items-baseline py-4">
            <dt className="w-48 shrink-0 text-sm text-gray-500">{label}</dt>
            <dd className="text-sm font-medium text-gray-900">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
