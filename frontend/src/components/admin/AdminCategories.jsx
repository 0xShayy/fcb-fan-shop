import { useState, useEffect } from 'react'
import { getAllCategories, createCategory, updateCategory, deleteCategory } from '../../services/categoryService'
import { Plus, Trash2, PencilLine, ArrowLeft, Layers } from 'lucide-react'
import { toast } from 'react-toastify'
import FormField from '../auth/FormField'
import Button from '../ui/Button'
import ConfirmModal from '../ui/ConfirmModal'

const initialForm = { name: '', description: '' }

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [mode, setMode] = useState('view') // 'view', 'form' или 'edit'
  const [currentId, setCurrentId] = useState(null)
  const [form, setForm] = useState({ ...initialForm })
  const [saving, setSaving] = useState(false)

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState(null)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const data = await getAllCategories()
      setCategories(data || [])
    } catch (error) {
      toast.error('Ошибка загрузки категорий')
    }
  }

  const startEditing = (cat) => {
    setForm({
      name: cat.name || '',
      description: cat.description || ''
    })
    setCurrentId(cat.id)
    setMode('edit')
  }

  const resetFormState = () => {
    setMode('view')
    setForm({ ...initialForm })
    setCurrentId(null)
  }

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name) return toast.warn('Название категории обязательно')

    setSaving(true)
    try {
      if (mode === 'edit') {
        await updateCategory(currentId, form)
        toast.success('Категория успешно обновлена')
      } else {
        await createCategory(form)
        toast.success('Категория добавлена')
      }
      
      resetFormState()
      fetchCategories()
    } catch (error) {
      toast.error(mode === 'edit' ? 'Не удалось обновить категорию' : 'Не удалось создать категорию')
    } finally {
      setSaving(false)
    }
  }

  const openDeleteModal = (id) => {
    setCategoryToDelete(id)
    setIsDeleteModalOpen(true)
  }

  const handleDeleteConfirm = async () => {
    try {
      await deleteCategory(categoryToDelete)
      toast.success('Категория успешно удалена')
      fetchCategories()
    } catch (error) {
      toast.error('Ошибка. Возможно, к категории привязаны товары.')
    } finally {
      setIsDeleteModalOpen(false)
      setCategoryToDelete(null)
    }
  }

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      {mode === 'view' ? (
        <>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Категории каталога ({categories.length})</h2>
            <Button icon={Plus} iconSize={18} onClick={() => setMode('form')} variant="blueGhost" size="medium">
              Создать категорию
            </Button>
          </div>

          {categories.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">Категории отсутствуют.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0 hover:bg-gray-50/50 px-2 rounded-lg transition-colors">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="p-2.5 bg-gray-100 rounded-lg text-gray-500 shrink-0 mt-0.5">
                      <Layers size={20} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900">{cat.name}</h3>
                      {cat.description && <p className="text-xs text-gray-400 mt-1 truncate">{cat.description}</p>}
                    </div>
                  </div>
                  <div className="flex items-center shrink-0 ml-4 gap-1">
                    {/* Кнопка редактирования в стиле личного кабинета */}
                    <button
                      onClick={() => startEditing(cat)}
                      className="p-2 text-gray-400 hover:text-fcb-dark-blue transition-colors rounded-full hover:bg-gray-50 cursor-pointer"
                      title="Редактировать категорию"
                    >
                      <PencilLine size={18} />
                    </button>
                    <button 
                      onClick={() => openDeleteModal(cat.id)} 
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors rounded-full hover:bg-gray-50 cursor-pointer"
                      title="Удалить категорию"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex items-center gap-3 mb-6">
            <button onClick={resetFormState} className="text-gray-500 hover:text-gray-700 transition-colors cursor-pointer">
              <ArrowLeft size={20} />
            </button>
            <h2 className="text-xl font-semibold text-gray-900">
              {mode === 'edit' ? 'Редактирование категории' : 'Новая категория'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Название категории *" value={form.name} onChange={handleChange('name')} placeholder="Например: Мерч или Аксессуары" />
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Описание категории</label>
              <textarea
                value={form.description}
                onChange={handleChange('description')}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-fcb-blue/20 focus:border-fcb-blue transition-colors text-sm resize-none"
                placeholder="Краткое описание..."
              />
            </div>

            <div className="flex justify-start gap-3 pt-2">
              <Button type="submit" variant="blue" loading={saving} size="medium">
                Сохранить
              </Button>
              <Button type="button" variant="ghost" onClick={resetFormState} size="medium">
                Отмена
              </Button>
            </div>
          </form>
        </>
      )}

      <ConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => { setIsDeleteModalOpen(false); setCategoryToDelete(null); }}
        onConfirm={handleDeleteConfirm}
        title="Удаление категории"
        message="Вы уверены, что хотите удалить эту категорию? Это сработает только если в ней нет товаров."
        confirmText="Удалить"
        variant="danger" 
      />
    </div>
  )
}