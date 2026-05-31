import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getProductsByCategory } from '../services/productService'
import { getAllTags } from '../services/tagService'
import { getAllCategories } from '../services/categoryService'
import { Tag, Search, SlidersHorizontal, X, ArrowUpDown, Sliders } from 'lucide-react'
import ProductCard from '../components/products/ProductCard'
import { Loader2 } from 'lucide-react'
import Spinner from '../components/ui/Spinner'

const AVAILABLE_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

export default function CategoryPage() {
  const { id } = useParams()
  const [products, setProducts] = useState([])
  const [categoryName, setCategoryName] = useState('')
  const [dbTags, setDbTags] = useState([])
  const [loading, setLoading] = useState(true)

  const [currentPage, setCurrentPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const ITEMS_PER_PAGE = 8

  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)

  const [search, setSearch] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [selectedSizes, setSelectedSizes] = useState([])
  const [selectedTags, setSelectedTags] = useState([])
  const [sortBy, setSortBy] = useState('default')

  const [appliedFilters, setAppliedFilters] = useState({
    search: '',
    minPrice: '',
    maxPrice: '',
    sizes: [],
    tags: [],
    sortBy: 'default'
  })

  useEffect(() => {
    setCurrentPage(1)
    setSearch('')
    setMinPrice('')
    setMaxPrice('')
    setSelectedSizes([])
    setSelectedTags([])
    setSortBy('default')
    setAppliedFilters({ search: '', minPrice: '', maxPrice: '', sizes: [], tags: [], sortBy: 'default' })
    setIsMobileFiltersOpen(false)
  }, [id])

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const tagsData = await getAllTags()
        setDbTags(tagsData || [])
      } catch (error) {
        console.error('Не удалось загрузить теги:', error)
      }
    }
    loadInitialData()
  }, [])

  useEffect(() => {
    const fetchCategoryData = async () => {
      setLoading(true)
      try {
        const data = await getProductsByCategory(id, currentPage, ITEMS_PER_PAGE, appliedFilters)
        setProducts(data.products || [])
        setTotalItems(data.totalCount || 0)

        const allCats = await getAllCategories()
        const currentCat = allCats.find(c => String(c.id) === String(id))
        setCategoryName(currentCat ? currentCat.name : 'Каталог')
      } catch (error) {
        console.error('Ошибка при загрузке данных категории:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCategoryData()
  }, [id, currentPage, appliedFilters])

  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE)

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleApplyFilters = (e) => {
    e?.preventDefault()
    setCurrentPage(1)
    setAppliedFilters({
      search,
      minPrice,
      maxPrice,
      sizes: selectedSizes,
      tags: selectedTags,
      sortBy
    })
    setIsMobileFiltersOpen(false)
  }

  const handleSortChange = (newSortValue) => {
    setSortBy(newSortValue)
    setCurrentPage(1)
    setAppliedFilters(prev => ({
      ...prev,
      sortBy: newSortValue
    }))
  }

  const handleResetFilters = () => {
    setSearch('')
    setMinPrice('')
    setMaxPrice('')
    setSelectedSizes([])
    setSelectedTags([])
    setSortBy('default')
    setCurrentPage(1)
    setAppliedFilters({ search: '', minPrice: '', maxPrice: '', sizes: [], tags: [], sortBy: 'default' })
    setIsMobileFiltersOpen(false)
  }

  const handleSizeToggle = (size) => {
    setSelectedSizes(prev =>
      prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
    )
  }

  const handleTagToggle = (tagId) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">

      <div className="border-b border-gray-200 pb-5 mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-3 uppercase tracking-tight">
            <Tag className="text-fcb-blue" size={26} />
            {categoryName}
          </h1>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-1.5">
            Найдено позиций: {totalItems}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">

          <button
            onClick={() => setIsMobileFiltersOpen(true)}
            className="flex lg:hidden items-center justify-center gap-2 border border-gray-200 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-800 bg-white active:bg-gray-50 rounded-none cursor-pointer w-full sm:w-auto"
          >
            <Sliders size={14} /> Фильтры
          </button>

          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto border border-gray-200 sm:border-transparent px-3 sm:px-0 py-1.5 sm:py-0 bg-white sm:bg-transparent">
            <label htmlFor="sortBy" className="text-[11px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1 shrink-0">
              <ArrowUpDown size={12} /> Сортировка:
            </label>
            <select
              id="sortBy"
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              className="bg-white border-none sm:border sm:border-gray-200 px-0 sm:px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-gray-800 focus:outline-none focus:border-gray-950 rounded-none cursor-pointer text-right sm:text-left"
            >
              <option value="default">По умолчанию</option>
              <option value="price_asc">Цена: по возрастанию</option>
              <option value="price_desc">Цена: по убыванию</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">

        {isMobileFiltersOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-50 lg:hidden animate-fadeIn"
            onClick={() => setIsMobileFiltersOpen(false)}
          />
        )}

        <aside className={`
          border border-gray-200 p-5 space-y-6 bg-white transition-all duration-300
          fixed inset-y-0 left-0 w-[300px] z-50 overflow-y-auto transform lg:transform-none lg:relative lg:inset-auto lg:w-auto lg:z-0
          ${isMobileFiltersOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'}
        `}>

          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <span className="text-xs font-black uppercase tracking-widest text-gray-900 flex items-center gap-2">
              <SlidersHorizontal size={14} /> Фильтры
            </span>

            <div className="flex items-center gap-3">
              {(appliedFilters.search || appliedFilters.minPrice || appliedFilters.maxPrice || appliedFilters.sizes.length > 0 || appliedFilters.tags.length > 0 || appliedFilters.sortBy !== 'default') && (
                <button
                  onClick={handleResetFilters}
                  className="text-[10px] font-bold text-red-600 uppercase tracking-wider hover:underline cursor-pointer flex items-center gap-0.5"
                >
                  <X size={10} /> Сбросить
                </button>
              )}
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="lg:hidden text-gray-400 hover:text-gray-900 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <form onSubmit={handleApplyFilters} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Поиск модели</label>
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Название..."
                  className="w-full pl-3 pr-8 py-2 border border-gray-200 text-xs font-medium focus:outline-none focus:border-gray-950 rounded-none placeholder:text-gray-400"
                />
                <Search size={14} className="absolute right-2.5 top-3 text-gray-400" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Цена (€)</label>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  placeholder="От"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full px-2 py-2 border border-gray-200 text-xs font-medium text-center focus:outline-none focus:border-gray-950 rounded-none"
                />
                <span className="text-gray-300">—</span>
                <input
                  type="number"
                  placeholder="До"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full px-2 py-2 border border-gray-200 text-xs font-medium text-center focus:outline-none focus:border-gray-950 rounded-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Размер одежды</label>
              <div className="grid grid-cols-3 gap-1.5">
                {AVAILABLE_SIZES.map(size => {
                  const isChecked = selectedSizes.includes(size)
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => handleSizeToggle(size)}
                      className={`py-2 text-center text-[11px] font-bold border rounded-none transition-all cursor-pointer select-none
                        ${isChecked
                          ? 'bg-gray-900 border-gray-900 text-white'
                          : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400'
                        }`}
                    >
                      {size}
                    </button>
                  )
                })}
              </div>
            </div>

            {dbTags.length > 0 && (
              <div className="space-y-2 border-t border-gray-100 pt-4">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Теги коллекций</label>
                <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
                  {dbTags.map(tag => {
                    const isChecked = selectedTags.includes(tag.id)
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => handleTagToggle(tag.id)}
                        className={`w-full py-2 px-3 text-left text-xs font-bold border rounded-none transition-all cursor-pointer select-none flex justify-between items-center
                          ${isChecked
                            ? 'bg-gray-900 border-gray-900 text-white'
                            : 'bg-white border-gray-200 text-gray-700 hover:border-gray-900'
                          }`}
                      >
                        <span>#{tag.name}</span>
                        {isChecked && <span className="text-[10px] bg-[#fed403] text-gray-950 px-1 font-black">✓</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gray-950 hover:bg-gray-800 text-white py-2.5 text-xs font-bold uppercase tracking-widest transition-colors rounded-none cursor-pointer mt-2 shadow-sm"
            >
              Применить фильтры
            </button>
          </form>
        </aside>

        <main>
          {loading ? (
            <Spinner/>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-gray-50 border border-gray-100 text-xs font-bold uppercase tracking-widest text-gray-400">
              Нет товаров, соответствующих фильтрам
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-1.5 mt-12 pt-6 border-t border-gray-100">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                    className="px-3 py-2 border border-gray-200 text-[11px] font-bold uppercase tracking-wider transition-colors hover:border-gray-900 disabled:opacity-20 disabled:hover:border-gray-200 rounded-none cursor-pointer"
                  >
                    Назад
                  </button>

                  {Array.from({ length: totalPages }, (_, index) => {
                    const pageNum = index + 1
                    const isActive = pageNum === currentPage

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-9 h-9 border text-[11px] font-bold transition-all rounded-none cursor-pointer
                          ${isActive
                            ? 'bg-gray-900 border-gray-900 text-white'
                            : 'bg-white border-gray-200 text-gray-700 hover:border-gray-400'
                          }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                    className="px-3 py-2 border border-gray-200 text-[11px] font-bold uppercase tracking-wider transition-colors hover:border-gray-900 disabled:opacity-20 disabled:hover:border-gray-200 rounded-none cursor-pointer"
                  >
                    Вперед
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}