import { useState, useEffect } from 'react'
import { getAllProducts, createProduct, updateProduct, deleteProduct } from '../../services/productService'
import { getAllCategories } from '../../services/categoryService'
import { getAllTags, createTag, deleteTag } from '../../services/tagService' 
import { Plus, Trash2, PencilLine, Tag as TagIcon, ArrowLeft, X } from 'lucide-react'
import { toast } from 'react-toastify'
import FormField from '../auth/FormField'
import Button from '../ui/Button'
import ConfirmModal from '../ui/ConfirmModal'

const initialForm = {
  name: '',
  description: '',
  price: '',
  images: '',
  categoryId: '',
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([]) 

  const [mode, setMode] = useState('view') 
  const [currentId, setCurrentId] = useState(null)
  const [form, setForm] = useState({ ...initialForm })
  const [saving, setSaving] = useState(false)

  const [formVariants, setFormVariants] = useState([{ size: 'ONE SIZE', stockQuantity: '0' }])
  const [selectedTags, setSelectedTags] = useState([])
  const [newTagName, setNewTagName] = useState('')


  const [categoryFilter, setCategoryFilter] = useState('')
  const [tagFilter, setTagFilter] = useState('') 
  const [sortBy, setSortBy] = useState('name-asc')

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const prodData = await getAllProducts()
      const catData = await getAllCategories()
      const tagData = await getAllTags() 
      setProducts(prodData || [])
      setCategories(catData || [])
      setTags(tagData || [])
    } catch (error) {
      console.error(error)
      toast.error('Ошибка при загрузке данных')
    }
  }


  const handleCreateTag = async (e) => {
    e.preventDefault()
    if (!newTagName.trim())
      return
    try {
      const created = await createTag({ name: newTagName.trim() })
      setTags(prev => [...prev, created])
      setSelectedTags(prev => [...prev, created.id]) 
      setNewTagName('')
      toast.success(`Тег "${created.name}" успешно добавлен в базу`)
    } catch (error) {
      toast.error('Не удалось создать тег (возможно, он уже существует)')
    }
  }

  const handleDeleteTagFromSystem = async (id, e) => {
    e.stopPropagation() 
    if (!window.confirm('Вы уверены, что хотите полностью удалить этот тег из системы? Он отвяжется от всех товаров.')) 
        return
    try {
      await deleteTag(id)
      setTags(prev => prev.filter(t => t.id !== id))
      setSelectedTags(prev => prev.filter(tId => tId !== id))
      if (tagFilter === String(id)) setTagFilter('')
      toast.success('Тег полностью удален из базы')
    } catch (error) {
      toast.error('Ошибка при удалении тега')
    }
  }

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
  }

  const handleVariantChange = (index, field, value) => {
    setFormVariants(prev => {
      const updated = [...prev]
      updated[index][field] = value
      return updated
    })
  }

  const handleTagToggle = (tagId) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    )
  }

  const startEditing = (prod) => {
    setForm({
      name: prod.name || '',
      description: prod.description || '',
      price: prod.price ? String(prod.price) : '',
      categoryId: prod.categoryId ? String(prod.categoryId) : '',
      images: prod.images && Array.isArray(prod.images) ? prod.images.join(', ') : '',
    })

    if (prod.variants && prod.variants.length > 0) {
      setFormVariants(prod.variants.map(v => ({ size: v.size, stockQuantity: String(v.stockQuantity) })))
    } else {
      setFormVariants([{ size: 'ONE SIZE', stockQuantity: '0' }])
    }

    setSelectedTags(prod.tags ? prod.tags.map(t => t.id) : [])
    setCurrentId(prod.id)
    setMode('edit')
  }

  const resetFormState = () => {
    setMode('view')
    setForm({ ...initialForm })
    setFormVariants([{ size: 'ONE SIZE', stockQuantity: '0' }])
    setSelectedTags([])
    setNewTagName('')
    setCurrentId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.price || !form.categoryId) {
      return toast.warn('Заполните обязательные поля')
    }

    setSaving(true)
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        categoryId: parseInt(form.categoryId),
        images: form.images ? form.images.split(',').map(img => img.trim()).filter(Boolean) : [],
        variants: formVariants.map(v => ({
          size: v.size.trim().toUpperCase(),
          stockQuantity: parseInt(v.stockQuantity) || 0
        })),
        tagIds: selectedTags 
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
      toast.error('Не удалось сохранить изменения')
    } finally {
      setSaving(false)
    }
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

  const getTotalStock = (prod) => {
    return prod.variants?.reduce((sum, v) => sum + v.stockQuantity, 0) || 0
  }

  const filteredAndSortedProducts = products
    .filter((prod) => {
      if (categoryFilter && prod.categoryId !== parseInt(categoryFilter)) return false
      if (tagFilter && !prod.tags?.some(t => t.id === parseInt(tagFilter))) return false
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name)
      if (sortBy === 'price-asc') return parseFloat(a.price) - parseFloat(b.price)
      if (sortBy === 'price-desc') return parseFloat(b.price) - parseFloat(a.price)
      if (sortBy === 'stock-asc') return getTotalStock(a) - getTotalStock(b)
      if (sortBy === 'stock-desc') return getTotalStock(b) - getTotalStock(a)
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100 mb-6">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Фильтр по категории</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-fcb-blue/20"
              >
                <option value="">Все категории</option>
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Фильтр по тегу</label>
              <select
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-fcb-blue/20"
              >
                <option value="">Все теги</option>
                {tags.map(tag => <option key={tag.id} value={tag.id}>{tag.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wider">Сортировка</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-fcb-blue/20"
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
                <div key={prod.id} className="flex items-center justify-between py-4 hover:bg-gray-50/50 px-2 rounded-lg transition-colors">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="p-2.5 bg-gray-100 rounded-lg text-gray-500 shrink-0 mt-0.5">
                      <TagIcon size={20} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">{prod.name}</h3>

                      <div className="flex flex-wrap gap-1 mt-1">
                        {prod.tags?.map(t => (
                          <span key={t.id} className="text-[10px] font-bold bg-blue-50 text-fcb-blue border border-blue-100 px-1.5 py-0.5 rounded">
                            {t.name}
                          </span>
                        ))}
                      </div>

                      <div className="text-xs text-gray-500 mt-2">
                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                          <span>Категория: <strong className="text-gray-700">{prod.category?.name || `ID: ${prod.categoryId}`}</strong></span>
                          <span>Цена: <strong className="text-fcb-blue">{prod.price} €</strong></span>
                          <span>Общее количество: <strong className="text-gray-700">{getTotalStock(prod)} шт.</strong></span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center shrink-0 ml-4 gap-1">
                    <button onClick={() => startEditing(prod)} className="p-2 text-gray-400 hover:text-fcb-dark-blue rounded-full hover:bg-gray-50 cursor-pointer">
                      <PencilLine size={18} />
                    </button>
                    <button onClick={() => { setProductToDelete(prod.id); setIsDeleteModalOpen(true); }} className="p-2 text-gray-400 hover:text-red-600 rounded-full hover:bg-gray-50 cursor-pointer">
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
            <button onClick={resetFormState} className="text-gray-500 hover:text-gray-700 cursor-pointer">
              <ArrowLeft size={20} />
            </button>
            <h2 className="text-xl font-semibold text-gray-900">{mode === 'edit' ? 'Редактирование' : 'Новый товар'}</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Название товара *" value={form.name} onChange={handleChange('name')} placeholder="Домашняя футболка" />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Категория *</label>
                <select
                  value={form.categoryId}
                  onChange={handleChange('categoryId')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-fcb-blue/20"
                >
                  <option value="">Выберите категорию</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <FormField label="Цена (в EUR) *" type="number" step="0.01" value={form.price} onChange={handleChange('price')} placeholder="89.99" />


              <div className="p-3 border border-gray-200 rounded-xl bg-gray-50/50 space-y-2.5">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Размеры и остатки *</label>
                  <button type="button" onClick={() => setFormVariants([...formVariants, { size: '', stockQuantity: '0' }])} className="text-xs font-semibold text-fcb-blue hover:underline cursor-pointer">
                    + Добавить размер
                  </button>
                </div>
                {formVariants.map((variant, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <input type="text" placeholder="Размер (S, M, L...)" value={variant.size} onChange={(e) => handleVariantChange(index, 'size', e.target.value)} className="w-1/2 px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs" required />
                    <input type="number" min="0" placeholder="Кол-во" value={variant.stockQuantity} onChange={(e) => handleVariantChange(index, 'stockQuantity', e.target.value)} className="w-1/2 px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs" required />
                    {formVariants.length > 1 && (
                      <button type="button" onClick={() => setFormVariants(formVariants.filter((_, i) => i !== index))} className="text-xs text-red-500 font-medium cursor-pointer">Удалить</button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 p-4 border border-gray-200 rounded-xl bg-gray-50/30">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Теги товара</label>
                <p className="text-xs text-gray-400 mb-2">Выберите теги для этого товара или добавьте совершенно новый ниже</p>

                {tags.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">База тегов пока пуста. Создайте первый тег ниже.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {tags.map(tag => {
                      const isSelected = selectedTags.includes(tag.id);
                      return (
                        <div
                          key={tag.id}
                          onClick={() => handleTagToggle(tag.id)}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer select-none
                            ${isSelected
                              ? 'bg-fcb-blue text-white border-fcb-blue shadow-sm'
                              : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}
                        >
                          <span>{tag.name}</span>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteTagFromSystem(tag.id, e)}
                            className={`p-0.5 rounded-md ${isSelected ? 'hover:bg-blue-700 text-blue-200' : 'hover:bg-gray-100 text-gray-400'}`}
                            title="Удалить тег вообще из базы"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex gap-2 items-end border-t border-gray-100 pt-3 mt-2">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Название нового тега (например: Новинка, Sale)"
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-fcb-blue/20"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleCreateTag}
                  className="px-3 py-1.5 bg-gray-900 text-white rounded-lg text-xs font-medium hover:bg-gray-800 transition-colors cursor-pointer"
                >
                  Создать тег
                </button>
              </div>
            </div>

            <FormField label="Ссылки на изображения (через запятую)" value={form.images} onChange={handleChange('images')} placeholder="https://site.com/img1.jpg" />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Описание товара</label>
              <textarea value={form.description} onChange={handleChange('description')} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none text-sm resize-none" placeholder="Описание..." />
            </div>

            <div className="flex justify-start gap-3 pt-2">
              <Button type="submit" variant="blue" loading={saving} size="medium">Сохранить</Button>
              <Button type="button" variant="ghost" onClick={resetFormState} size="medium">Отмена</Button>
            </div>
          </form>
        </>
      )}

      <ConfirmModal isOpen={isDeleteModalOpen} onClose={() => { setIsDeleteModalOpen(false); setProductToDelete(null); }} onConfirm={handleDeleteConfirm} title="Удаление товара" message="Вы уверены, что хотите окончательно удалить этот товар из каталога?" confirmText="Удалить" variant="danger" />
    </div>
  )
}