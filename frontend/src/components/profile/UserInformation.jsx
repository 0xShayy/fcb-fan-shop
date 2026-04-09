import { useAuth } from '../../context/AuthContext'

function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export default function UserInformation() {
  const { user } = useAuth()

  if (!user) return null

  const fields = [
    { label: 'ID', value: user.id?.toString() },
    { label: 'Имя', value: user.name },
    { label: 'Фамилия', value: user.surname },
    { label: 'Email', value: user.email },
    { label: 'Дата рождения', value: formatDate(user.dateOfBirth)},
    { label: 'Дата регистрации', value: formatDate(user.createdAt) },
  ]

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Информация о профиле</h2>

      <dl className="divide-y divide-gray-100">
        {fields.map(({ label, value }) => (
          <div key={label} className="flex items-baseline py-4">
            <dt className="w-48 shrink-0 text-sm text-gray-500">{label}</dt>
            <dd className="text-sm font-medium text-gray-900">{value || '—'}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
