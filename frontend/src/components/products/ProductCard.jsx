import { ShoppingCart, Heart } from 'lucide-react' 
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext' 
import { useFavorites } from '../../context/FavouriteContext' 
import { toast } from 'react-toastify' 

export default function ProductCard({ product }) {
  const navigate = useNavigate()
  const { addItem, loading: cartLoading } = useCart() 
  const { isFavorite, toggleFavorite } = useFavorites() 

  const totalStock = product.variants?.reduce((sum, v) => sum + (v.stockQuantity || 0), 0) || 0
  const isOutOfStock = totalStock === 0

  const hasLike = isFavorite(product.id)

  const handleCardClick = () => {
    navigate(`/product/${product.id}`)
  }

  const handleFavoriteClick = (e) => {
    e.stopPropagation() 
    toggleFavorite(product.id)
  }

  const handleAddToCart = async (e) => {
    e.stopPropagation() 

    if (!localStorage.getItem('token')) {
      toast.error('Для добавления товаров в корзину необходимо войти в аккаунт!')
      navigate('/login')
      return
    }

    const variants = product.variants || []
    const availableVariants = variants.filter(v => v.stockQuantity > 0)

    if (availableVariants.length === 0) {
      toast.error('Товара нет в наличии')
      return
    }

    if (availableVariants.length === 1) {
      try {
        const targetVariant = availableVariants[0]
        await addItem(product.id, targetVariant.size, 1)
        toast.success(`Товар добавлен в корзину (Размер: ${targetVariant.size})`)
      } catch (error) {
        const serverMessage = error.response?.data?.message || 'Не удалось добавить товар'
        toast.error(serverMessage)
      }
    } else {
      toast.info('Пожалуйста, выберите подходящий размер на странице товара')
      navigate(`/product/${product.id}`)
    }
  }

  return (
    <div 
      onClick={handleCardClick}
      className="bg-white border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col group cursor-pointer rounded-none relative"
    >
      <div className="aspect-square bg-gray-50 relative overflow-hidden flex items-center justify-center rounded-none">
        
        <button
          onClick={handleFavoriteClick}
          className="absolute top-2 left-2 z-20 p-2 bg-white/80 backdrop-blur-sm border border-gray-200 text-gray-400 hover:text-red-500 transition-colors rounded-none cursor-pointer flex items-center justify-center shadow-sm"
          title={hasLike ? "Убрать из избранного" : "Добавить в избранное"}
        >
          <Heart 
            size={16} 
            className={hasLike ? "fill-red-500 text-red-500" : "transition-colors"} 
          />
        </button>

        {product.images && product.images.length > 0 ? (
          <img 
            src={product.images[0]} 
            alt={product.name} 
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="text-gray-300 uppercase tracking-widest text-xs select-none">Нет фото</div>
        )}
        
        {isOutOfStock && (
          <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] uppercase font-bold px-2 py-0.5 shadow-sm z-10 rounded-none">
            Нет в наличии
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        {product.tags && product.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {product.tags.map(tag => (
              <span 
                key={tag.id} 
                className="text-[9px] uppercase font-bold tracking-wider bg-blue-50 text-fcb-blue border border-blue-100 px-1.5 py-0.5 rounded-none"
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}

        <h3 className="text-sm font-semibold text-gray-900 group-hover:text-fcb-blue transition-colors line-clamp-2 min-h-[40px]">
          {product.name}
        </h3>
        
        <p className="text-xs text-gray-400 mt-1 line-clamp-2 flex-1">
          {product.description || 'Описание отсутствует'}
        </p>

        <p className="text-[11px] text-gray-400 mt-2">
          {isOutOfStock ? (
            <span className="text-red-500 font-medium">Распродано</span>
          ) : (
            <span>В наличии: <strong className="text-gray-600">{totalStock} шт.</strong></span>
          )}
        </p>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
          <span className={`text-base font-bold transition-colors ${
            isOutOfStock ? 'text-gray-400 font-medium line-through/none' : 'text-fcb-dark-blue'
          }`}>
            {product.price} €
          </span>
          
          <button 
            disabled={isOutOfStock || cartLoading}
            onClick={handleAddToCart}
            className="p-2 bg-fcb-blue text-white hover:bg-fcb-dark-blue disabled:bg-gray-200 disabled:text-gray-400 transition-colors cursor-pointer rounded-none flex items-center justify-center"
            title={isOutOfStock ? "Нет в наличии" : "Добавить в корзину"}
          >
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}