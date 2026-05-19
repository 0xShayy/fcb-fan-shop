import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getProductsByCategory } from '../services/productService'
import { getAllCategories } from '../services/categoryService'
import { Tag } from 'lucide-react'
import ProductCard from '../components/products/ProductCard' 

export default function CategoryPage() {
  const { id } = useParams()
  const [products, setProducts] = useState([])
  const [categoryName, setCategoryName] = useState('')
  const [loading, setLoading] = useState(true)

  const [currentPage, setCurrentPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const ITEMS_PER_PAGE = 12

  useEffect(() => {
    setCurrentPage(1)
  }, [id])

  useEffect(() => {
    const fetchCategoryData = async () => {
      setLoading(true)
      try {
        const data = await getProductsByCategory(id, currentPage, ITEMS_PER_PAGE)
        setProducts(data.products || [])
        setTotalItems(data.totalCount || 0)

        const allCats = await getAllCategories()
        const currentCat = allCats.find(c => String(c.id) === String(id))
        setCategoryName(currentCat ? currentCat.name : 'Каталог')
      } catch (error) {
        console.error('Ошибка при загрузке категории:', error)
      } 
      finally {
        setLoading(false)
      }
    }

    fetchCategoryData()
  }, [id, currentPage])

  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE)

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96 text-fcb-blue font-semibold">
        Загрузка товаров...
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="border-b border-gray-200 pb-5 mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Tag className="text-fcb-blue" size={28} />
          {categoryName}
        </h1>
        <p className="text-sm text-gray-500 mt-2">
          Найдено товаров: <strong className="text-gray-800">{totalItems}</strong>
        </p>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-none border border-gray-100">
          <p className="text-gray-500 text-sm">В этой категории пока нет товаров.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>


          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-12 pt-6 border-t border-gray-100">
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="px-4 py-2 border border-gray-200 text-xs font-bold uppercase tracking-wider transition-colors hover:border-gray-900 hover:bg-gray-50 disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:bg-white rounded-none cursor-pointer"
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
                    className={`w-10 h-10 border text-xs font-bold transition-all rounded-none cursor-pointer
                      ${isActive 
                        ? 'bg-gray-900 border-gray-900 text-white' 
                        : 'bg-white border-gray-200 text-gray-800 hover:border-gray-400'
                      }`}
                  >
                    {pageNum}
                  </button>
                )
              })}

              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="px-4 py-2 border border-gray-200 text-xs font-bold uppercase tracking-wider transition-colors hover:border-gray-900 hover:bg-gray-50 disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:bg-white rounded-none cursor-pointer"
              >
                Вперед
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}