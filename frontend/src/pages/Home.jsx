import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getAllProducts } from '../services/productService'
import { getAllCategories } from '../services/categoryService'
import { ArrowRight, ShoppingBag, Layers, Flame } from 'lucide-react'
import ProductCard from '../components/products/ProductCard'

export default function HomePage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true)
      try {
        const cats = await getAllCategories()
        setCategories(cats || [])
        const prods = await getAllProducts({ limit: 4 })
        setProducts(prods || [])
      } catch (error) {
        console.error('Ошибка при загрузке данных для главной страницы:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchHomeData()
  }, [])

  return (
    <div className="w-full min-h-screen bg-white">
      
      <section 
        className="relative w-full h-[500px] md:h-[600px] bg-gray-950 flex items-center overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1585170236738-aadfce97f025?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8Y2FtcCUyMG5vdXxlbnwwfHwwfHx8MA%3D%3D')" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-900/90 to-transparent z-10" />
        <div className="absolute -right-20 -top-20 w-[600px] h-[600px] bg-[#fed403]/10 blur-[150px] pointer-events-none rounded-full" />
        
        <div className="max-w-7xl mx-auto px-4 w-full relative z-20 text-white">
          <div className="max-w-xl space-y-6">
            <span className="inline-block bg-[#fed403] text-gray-950 text-[10px] font-black uppercase tracking-widest px-2.5 py-1">
              Новая Коллекция
            </span>
            <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight leading-none">
              Barça Store <br />
              <span className="text-[#fed403]">Més que un shop </span>
            </h1>
            <p className="text-gray-400 text-sm md:text-base font-medium max-w-sm">
              Эксклюзивные оригинальные джерси, ретро-коллекции и сувениры FC Barcelona. 
            </p>
            <div className="pt-2">
              <Link
                to={categories.length > 0 ? `/category/${categories[0].id}` : '/'}
                className="inline-flex items-center gap-3 bg-white text-gray-950 hover:bg-[#fed403] hover:text-gray-950 px-6 py-3.5 text-xs font-black uppercase tracking-widest transition-all rounded-none shadow-lg group"
              >
                В каталог
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>


      <div className="max-w-7xl mx-auto px-4 py-16 space-y-20">

        <section className="space-y-6">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
            <Layers className="text-gray-900" size={20} />
            <h2 className="text-lg font-black uppercase tracking-wider text-gray-900">
              Популярные категории
            </h2>
          </div>

          {categories.length === 0 ? (
            <div className="text-xs font-bold text-gray-400 uppercase tracking-widest py-4">
              Категории обновляются...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/category/${category.id}`}
                  className="border border-gray-200 p-6 bg-white hover:border-gray-950 transition-all group flex flex-col justify-between h-36 rounded-none relative overflow-hidden"
                >
                  <div className="space-y-1 relative z-10">
                    <h3 className="font-black uppercase tracking-tight text-gray-900 group-hover:text-gray-950 text-base">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="text-gray-400 text-xs line-clamp-2 font-medium">
                        {category.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-gray-900 mt-4 group-hover:underline relative z-10">
                    Перейти <ArrowRight size={12} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-black uppercase tracking-wider text-gray-900">
                Популярные товары
              </h2>
            </div>
            {categories.length > 0 && (
              <Link 
                to={`/category/${categories[0].id}`} 
                className="text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-gray-950 flex items-center gap-1 transition-colors"
              >
                Смотреть все <ArrowRight size={12} />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="border border-gray-100 p-4 h-80 bg-gray-50 animate-pulse flex items-center justify-center text-xs font-bold text-gray-300 uppercase tracking-widest">
                  Загрузка...
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 border border-gray-100 text-xs font-bold uppercase tracking-widest text-gray-400">
              Каталог пуст
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

      </div>
      
    </div>
  )
}