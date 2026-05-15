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

  useEffect(() => {
    const fetchCategoryData = async () => {
      setLoading(true)
      try {
        const prodData = await getProductsByCategory(id)
        setProducts(prodData || [])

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
  }, [id])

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
          Найдено товаров: <strong className="text-gray-800">{products.length}</strong>
        </p>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-100">
          <p className="text-gray-500 text-sm">В этой категории пока нет товаров. Мы скоро их добавим!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}