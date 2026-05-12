import { useState, useEffect } from 'react'
import { getAll, create, deleteAdress, update, setDefault } from '../../services/addressService'
import { parseErrors } from '../../utils/parseErrors'
import FormField from '../auth/FormField'
import Button from '../ui/Button'
import ConfirmModal from '../ui/ConfirmModal' 
import { toast } from 'react-toastify' 
import { Plus, Trash2, PencilLine, MapPin, Pin } from 'lucide-react'

const initialForm = {
  country: '',
  city: '',
  addressLine: '',
  postalCode: '',
  isDefault: false,
}

export default function UserAddresses() {
  const [addresses, setAddresses] = useState([])
  const [mode, setMode] = useState('view')
  const [currentId, setCurrentId] = useState(null)
  const [form, setForm] = useState({ ...initialForm })
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [addressToDelete, setAddressToDelete] = useState(null)

  useEffect(() => {
    fetchAddresses()
  }, [])

  const fetchAddresses = async () => {
    try {
      const data = await getAll()
      setAddresses(data)
    } catch (error) {
      console.error('Failed to fetch addresses:', error)
    }
  }

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const resetForm = () => {
    setForm({ ...initialForm })
    setFieldErrors({})
    setCurrentId(null)
  }

  const handleCancel = () => {
    setMode('view')
    resetForm()
  }

  const handleSave = async () => {
    setFieldErrors({})
    setSaving(true)

    try {
      if (mode === 'adding') {
        await create(form)
        toast.success('Адрес успешно добавлен')
      } else if (mode === 'editing' && currentId) {
        await update(currentId, form)
        toast.success('Адрес успешно обновлен')
      }
      
      await fetchAddresses()
      handleCancel()
    } catch (err) {
      const raw = err.response?.data?.message || err.response?.data?.error || ''
      if (raw.includes(':')) {
        setFieldErrors(parseErrors(raw))
      } else {
        setFieldErrors({ _global: raw || 'Ошибка при сохранении адреса' })
        toast.error(raw || 'Ошибка при сохранении адреса')
      }
    } finally {
      setSaving(false)
    }
  }

  const openDeleteModal = (id) => {
    setAddressToDelete(id)
    setIsDeleteModalOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!addressToDelete) return
    try {
      await deleteAdress(addressToDelete)
      toast.success('Адрес успешно удален')
      fetchAddresses()
    } catch (error) {
      console.error('Failed to delete address:', error)
      toast.error('Не удалось удалить адрес')
    } finally {
      setIsDeleteModalOpen(false)
      setAddressToDelete(null)
    }
  }

  const handleSetDefault = async (id) => {
    try {
      await setDefault(id)
      toast.success('Адрес установлен по умолчанию')
      fetchAddresses()
    } catch (error) {
      console.error('Failed to set default address:', error)
      toast.error('Не удалось изменить основной адрес')
    }
  }

  const startEditing = (address) => {
    setForm({
      country: address.country,
      city: address.city,
      addressLine: address.addressLine,
      postalCode: address.postalCode,
      isDefault: address.isDefault,
    })
    setCurrentId(address.id)
    setMode('editing')
    setFieldErrors({})
  }

  const startAdding = () => {
    resetForm()
    setMode('adding')
  }

  if (mode === 'adding' || mode === 'editing') {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          {mode === 'adding' ? 'Добавление адреса' : 'Редактирование адреса'}
        </h2>

        <div className="space-y-5 max-w-md">
          {fieldErrors._global && (
            <div className="bg-red-50 border border-red-200 text-fcb-red text-sm p-3 rounded">
              {fieldErrors._global}
            </div>
          )}

          <FormField
            id="country"
            label="Страна"
            value={form.country}
            onChange={handleChange('country')}
            error={fieldErrors.country}
            placeholder="США"
          />

          <FormField
            id="city"
            label="Город"
            value={form.city}
            onChange={handleChange('city')}
            error={fieldErrors.city}
            placeholder="Минск"
          />

          <FormField
            id="addressLine"
            label="Адрес (Улица, дом, кв.)"
            value={form.addressLine}
            onChange={handleChange('addressLine')}
            error={fieldErrors.addressLine}
            placeholder="ул. Пушкина, д. 10, кв. 5"
          />

          <FormField
            id="postalCode"
            label="Почтовый индекс"
            value={form.postalCode}
            onChange={handleChange('postalCode')}
            error={fieldErrors.postalCode}
            placeholder="101000"
          />

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="isDefault"
              checked={form.isDefault}
              onChange={handleChange('isDefault')}
              className="w-4 h-4 text-fcb-dark-blue border-gray-300 rounded focus:ring-fcb-dark-blue"
            />
            <label htmlFor="isDefault" className="text-sm text-gray-700 select-none cursor-pointer">
              Использовать по умолчанию
            </label>
          </div>
          {fieldErrors.isDefault && (
             <p className="text-xs text-fcb-red -mt-3">{fieldErrors.isDefault}</p>
          )}

          <div className="flex gap-3 pt-4">
            <Button variant='main' onClick={handleSave} disabled={saving} size='large'>
              {saving ? 'Сохранение...' : 'Сохранить'}
            </Button>
            <Button variant="ghost" onClick={handleCancel} size='large'>
              Отмена
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Адреса доставки</h2>
        <Button 
          icon={Plus} 
          iconSize={18} 
          onClick={startAdding} 
          variant='blueGhost' 
          size='medium'
        >
          Добавить адрес
        </Button>
      </div>

      {addresses.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-gray-500">У вас пока нет сохраненных адресов.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map((address) => (
            <div
              key={address.id}
              className={`p-4 rounded-lg border transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                address.isDefault 
                  ? 'border-fcb-dark-blue bg-blue-50/30' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex gap-3">
                <div className={`p-2 rounded-full h-fit shrink-0 ${
                  address.isDefault ? 'bg-fcb-dark-blue text-white' : 'bg-gray-100 text-gray-400'
                }`}>
                  <MapPin size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-semibold text-gray-900">
                      {address.city}, {address.country}
                    </span>
                    {address.isDefault && (
                      <span className="text-[10px] bg-fcb-dark-blue text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                        По умолчанию
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{address.addressLine}</p>
                  {address.postalCode && (
                    <p className="text-sm text-gray-500 mt-1">Индекс: {address.postalCode}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 sm:self-start">
                {!address.isDefault && (
                  <button
                    onClick={() => handleSetDefault(address.id)}
                    className="p-2 text-gray-400 hover:text-green-600 transition-colors rounded-full hover:bg-gray-50 cursor-pointer"
                    title="Сделать основным"
                  >
                    <Pin size={18} />
                  </button>
                )}
                <button
                  onClick={() => startEditing(address)}
                  className="p-2 text-gray-400 hover:text-fcb-dark-blue transition-colors rounded-full hover:bg-gray-50 cursor-pointer"
                  title="Редактировать"
                >
                  <PencilLine size={18} />
                </button>
                <button
                  onClick={() => openDeleteModal(address.id)}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors rounded-full hover:bg-gray-50 cursor-pointer"
                  title="Удалить"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => { setIsDeleteModalOpen(false); setAddressToDelete(null); }}
        onConfirm={handleDeleteConfirm}
        title="Удаление адреса"
        message="Вы уверены, что хотите удалить этот адрес доставки?"
        confirmText="Удалить"
        variant="danger" 
      />
    </div>
  )
}