import { useState, useEffect } from 'react'
import { getAllProducts, createProduct, updateProduct, deleteProduct } from '../../services/productService'
import { getAllCategories } from '../../services/categoryService'
import { Plus, Trash2, PencilLine, Tag, ArrowLeft, ArrowUpDown } from 'lucide-react'
import { toast } from 'react-toastify'
import FormField from '../auth/FormField'
import Button from '../ui/Button'
import ConfirmModal from '../ui/ConfirmModal'

const initialForm = {
  name: '',
  description: '',
  price: '',
  stockQuantity: '',
  images: '',
  categoryId: '',
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [mode, setMode] = useState('view') // 'view', 'form', 'edit'
  const [currentId, setCurrentId] = useState(null)
  const [form, setForm] = useState({ ...initialForm })
  const [saving, setSaving] = useState(false)
  
  const [categoryFilter, setCategoryFilter] = useState('')
  const [sortBy, setSortBy] = useState('name-asc') // 'name-asc', 'price-asc', 'price-desc', 'stock-asc', 'stock-desc'

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const prodData = await getAllProducts()
      const catData = await getAllCategories()
      setProducts(prodData || [])
      setCategories(catData || [])
    } catch (error) {
      console.error('Failed to fetch product data:', error)
      toast.error('Ошибка при загрузке товаров')
    }
  }

  const startEditing = (prod) => {
    setForm({
      name: prod.name || '',
      description: prod.description || '',
      price: prod.price ? String(prod.price) : '',
      stockQuantity: prod.stockQuantity ? String(prod.stockQuantity) : '0',
      categoryId: prod.categoryId ? String(prod.categoryId) : '',
      images: prod.images && Array.isArray(prod.images) ? prod.images.join(', ') : '',
    })
    setCurrentId(prod.id)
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
    if (!form.name || !form.price || !form.categoryId) {
      return toast.warn('Заполните обязательные поля')
    }

    setSaving(true)
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        stockQuantity: parseInt(form.stockQuantity) || 0,
        categoryId: parseInt(form.categoryId),
        images: form.images ? form.images.split(',').map(img => img.trim()).filter(Boolean) : []
      }
      
      if (mode === 'edit') {
        await updateProduct(currentId, payload)
        toast.success('Товар успешно обновлен')
      } else {
        await createProduct(payload)
        toast.success('Товар успешно добавлен')
      }
      
      resetFormState()
      fetchData()
    } catch (error) {
      toast.error(mode === 'edit' ? 'Не удалось обновить товар' : 'Не удалось сохранить товар')
    } finally {
      setSaving(false)
    }
  }

  const openDeleteModal = (id) => {
    setProductToDelete(id)
    setIsDeleteModalOpen(true)
  }

  const handleDeleteConfirm = async () => {
    try {
      await deleteProduct(productToDelete)
      toast.success('Товар удален')
      fetchData()
    } catch (error) {
      toast.error('Ошибка при удалении товара')
    } finally {
      setIsDeleteModalOpen(false)
      setProductToDelete(null)
    }
  }

  const filteredAndSortedProducts = products
    .filter((prod) => {
      if (categoryFilter && prod.categoryId !== parseInt(categoryFilter)) {
        return false
      }
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name)
      }
      if (sortBy === 'price-asc') {
        return parseFloat(a.price) - parseFloat(b.price)
      }
      if (sortBy === 'price-desc') {
        return parseFloat(b.price) - parseFloat(a.price)
      }
      if (sortBy === 'stock-asc') {
        return a.stockQuantity - b.stockQuantity
      }
      if (sortBy === 'stock-desc') {
        return b.stockQuantity - a.stockQuantity
      }
      return 0
    })

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      {mode === 'view' ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Товары каталога ({filteredAndSortedProducts.length})</h2>
            <Button icon={Plus} iconSize={18} onClick={() => setMode('form')} variant="blueGhost" size="medium">
              Добавить товар
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100 mb-6">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Фильтр по категории</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-fcb-blue/20 focus:border-fcb-blue transition-colors text-sm"
              >
                <option value="">Все категории</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Сортировка</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-fcb-blue/20 focus:border-fcb-blue transition-colors text-sm"
              >
                <option value="name-asc">По алфавиту (А-Я)</option>
                <option value="price-asc">Цена: по возрастанию</option>
                <option value="price-desc">Цена: по убыванию</option>
                <option value="stock-asc">Остаток: сначала мало</option>
                <option value="stock-desc">Остаток: сначала много</option>
              </select>
            </div>
          </div>

          {filteredAndSortedProducts.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">Товары с выбранными фильтрами отсутствуют.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredAndSortedProducts.map((prod) => (
                <div key={prod.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0 hover:bg-gray-50/50 px-2 rounded-lg transition-colors">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="p-2.5 bg-gray-100 rounded-lg text-gray-500 shrink-0 mt-0.5">
                      <Tag size={20} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">{prod.name}</h3>
                      <p className="text-xs text-gray-500 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                        <span>Категория: <strong className="text-gray-700">{prod.category?.name || `ID: ${prod.categoryId}`}</strong></span>
                        <span>Цена: <strong className="text-fcb-blue">{prod.price} €</strong></span>
                        <span>Остаток: <strong className="text-gray-700">{prod.stockQuantity} шт.</strong></span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center shrink-0 ml-4 gap-1">
                    <button
                      onClick={() => startEditing(prod)}
                      className="p-2 text-gray-400 hover:text-fcb-dark-blue transition-colors rounded-full hover:bg-gray-50 cursor-pointer"
                      title="Редактировать товар"
                    >
                      <PencilLine size={18} />
                    </button>
                    <button
                      onClick={() => openDeleteModal(prod.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors rounded-full hover:bg-gray-50 cursor-pointer"
                      title="Удалить товар"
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
              {mode === 'edit' ? 'Редактирование товара' : 'Новый товар'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Название товара *" value={form.name} onChange={handleChange('name')} placeholder="Домашняя футболка 2026" />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Категория *</label>
                <select
                  value={form.categoryId}
                  onChange={handleChange('categoryId')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-fcb-blue/20 focus:border-fcb-blue transition-colors text-sm"
                >
                  <option value="">Выберите категорию</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Цена (в EUR) *" type="number" step="0.01" value={form.price} onChange={handleChange('price')} placeholder="89.99" />
              <FormField label="Количество на складе" type="number" value={form.stockQuantity} onChange={handleChange('stockQuantity')} placeholder="50" />
            </div>

            <FormField label="Ссылки на изображения (через запятую)" value={form.images} onChange={handleChange('images')} placeholder="https://site.com/img1.jpg" />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Описание товара</label>
              <textarea
                value={form.description}
                onChange={handleChange('description')}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-fcb-blue/20 focus:border-fcb-blue transition-colors text-sm resize-none"
                placeholder="Описание..."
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
        onClose={() => { setIsDeleteModalOpen(false); setProductToDelete(null); }}
        onConfirm={handleDeleteConfirm}
        title="Удаление товара"
        message="Вы уверены, что хотите окончательно удалить этот товар из каталога?"
        confirmText="Удалить"
        variant="danger" 
      />
    </div>
  )
}