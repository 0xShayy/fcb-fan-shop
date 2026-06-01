import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProductById } from '../services/productService'
import { useCart } from '../context/CartContext'
import { ShoppingCart, Plus, Minus, Truck, ShieldCheck, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'
import Spinner from '../components/ui/Spinner'
import InlineSpinner from '../components/ui/InlineSpinner'

export default function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { cart, addItem, loading: cartLoading } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)

  const [selectedSize, setSelectedSize] = useState(null)
  const [openSection, setOpenSection] = useState('description')

  const touchStartX = useRef(null)

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true)
      try {
        const data = await getProductById(id)
        setProduct(data)

        const firstAvailable = data.variants?.find(v => v.stockQuantity > 0)
        if (firstAvailable) {
          setSelectedSize(firstAvailable.size)
        }
      } catch (error) {
        console.error('Ошибка при загрузке товара:', error)
        toast.error('Не удалось загрузить данные о товаре')
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-gray-50">
        <Loader2 className="animate-spin text-fcb-blue" size={40} />
        <span className="text-xs font-bold tracking-widest uppercase text-gray-400 animate-pulse">
          Загрузка данных...
        </span>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="text-center py-20 uppercase tracking-widest text-xs text-gray-500">
        Товар не найден
      </div>
    )
  }

  const currentVariant = product.variants?.find(v => v.size === selectedSize)
  const quantityInCart = cart?.items?.find(item => item.variantId === currentVariant?.id)?.quantity || 0
  const isLimitReached = currentVariant && quantityInCart >= currentVariant.stockQuantity
  const totalStock = product.variants?.reduce((sum, v) => sum + (v.stockQuantity || 0), 0) || 0
  const isOutOfStock = totalStock === 0

  const toggleSection = (section) => {
    setOpenSection(openSection === section ? null : section)
  }

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchMove = (e) => {
    if (!touchStartX.current || !product.images || product.images.length <= 1) return

    const touchEndX = e.touches[0].clientX
    const diff = touchStartX.current - touchEndX

    if (Math.abs(diff) > 50) {
      if (diff > 0 && activeImage < product.images.length - 1) {
        setActiveImage(prev => prev + 1)
        touchStartX.current = null
      } else if (diff < 0 && activeImage > 0) {
        setActiveImage(prev => prev - 1)
        touchStartX.current = null
      }
    }
  }

  const handleAddToCart = async () => {
    if (!localStorage.getItem('token')) {
      toast.error('Для добавления товаров в корзину необходимо войти в аккаунт!')
      navigate('/login')
      return
    }

    if (!selectedSize && !isOutOfStock) {
      toast.warning('Пожалуйста, выберите размер одежды')
      return
    }

    if (isLimitReached) {
      toast.error('Вы уже добавили максимально доступное количество товара')
      return
    }

    try {
      await addItem(product.id, selectedSize, 1)
      toast.success(`Товар добавлен в корзину (Размер: ${selectedSize})`

      )
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-4 md:py-10 bg-white">
      <div className="grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-6 lg:gap-12 items-start">

        <div className="flex flex-col md:flex-row gap-4 w-full order-1">

          {product.images && product.images.length > 1 && (
            <div className="hidden md:flex flex-col gap-2 w-16 shrink-0">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setActiveImage(index)}
                  className={`aspect-[3/4] border transition-all overflow-hidden rounded-none ${activeImage === index ? 'border-gray-900 opacity-100' : 'border-transparent opacity-50 hover:opacity-100'
                    }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 flex flex-col gap-3">
            <div
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              className="aspect-[3/4] max-h-[60vh] md:max-h-[75vh] bg-[#f6f6f6] overflow-hidden flex items-center justify-center relative rounded-none select-none touch-pan-y"
            >
              {product.images && product.images.length > 0 ? (
                <img
                  src={product.images[activeImage]}
                  alt={product.name}
                  className="w-full h-full object-contain md:object-cover pointer-events-none"
                />
              ) : (
                <div className="text-gray-400 text-xs uppercase tracking-widest">Нет фото</div>
              )}

              {product.images && product.images.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 md:hidden bg-black/10 px-2 py-1 rounded-full backdrop-blur-xs">
                  {product.images.map((_, index) => (
                    <div
                      key={index}
                      className={`w-1.5 h-1.5 rounded-full transition-all ${activeImage === index ? 'bg-gray-900 scale-110' : 'bg-gray-400/60'
                        }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {product.images && product.images.length > 1 && (
              <div className="flex md:hidden gap-2 overflow-x-auto pb-1 scrollbar-none snap-x snap-mandatory">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImage(index)}
                    className={`w-14 aspect-[3/4] shrink-0 border transition-all snap-start ${activeImage === index ? 'border-gray-900 opacity-100' : 'border-gray-200 opacity-60'
                      }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>

        <div className="order-2 md:order-2 space-y-6">
          <div>
            {product.tags && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {product.tags.map(tag => (
                  <span
                    key={tag.id}
                    className="text-[9px] uppercase font-bold tracking-wider bg-blue-50 text-fcb-blue border border-blue-100 px-2 py-0.5 rounded-none"
                  >
                    {tag.name}
                  </span>
                ))}
              </div>
            )}

            <h1 className="text-xl md:text-2xl font-bold text-gray-900 uppercase leading-tight">
              {product.name}
            </h1>
          </div>

          {!isOutOfStock && product.variants && product.variants.length > 0 && (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-bold text-gray-500 uppercase tracking-wider">
                <span>Выберите размер</span>
                {selectedSize && currentVariant && (
                  <span className="text-gray-400 font-normal normal-case flex flex-wrap items-center justify-end gap-1.5">
                    Осталось: <span className="font-bold text-gray-700">{currentVariant.stockQuantity} шт.</span>
                    {quantityInCart > 0 && (
                      <span className="text-fcb-blue font-bold bg-blue-50 px-1.5 py-0.5 text-[11px]">
                        (В корзине: {quantityInCart} шт.)
                      </span>
                    )}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const hasStock = variant.stockQuantity > 0
                  const isSelected = selectedSize === variant.size
                  const countInCart = cart?.items?.find(item => item.variantId === variant.id)?.quantity || 0

                  return (
                    <button
                      key={variant.id || variant.size}
                      type="button"
                      disabled={!hasStock}
                      onClick={() => setSelectedSize(variant.size)}
                      className={`min-w-[50px] px-3 py-2.5 border text-center text-xs font-bold transition-all rounded-none cursor-pointer select-none relative
                        ${!hasStock
                          ? 'border-gray-100 text-gray-300 line-through bg-gray-50/50 cursor-not-allowed'
                          : isSelected
                            ? 'border-gray-900 bg-gray-900 text-white shadow-sm'
                            : 'border-gray-200 text-gray-800 bg-white hover:border-gray-400'
                        }`}
                    >
                      {variant.size}
                      {!isSelected && countInCart > 0 && (
                        <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-fcb-blue rounded-full"></span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="border-t border-b border-gray-100 py-4 flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Итоговая стоимость</span>
              <span className="text-2xl font-black text-fcb-dark-blue">
                {product.price} €
              </span>
            </div>

            <button
              disabled={isOutOfStock || (!selectedSize && !isOutOfStock) || cartLoading || isLimitReached}
              onClick={handleAddToCart}
              className={`w-full py-3.5 flex items-center justify-center gap-3 transition-all duration-300 font-bold uppercase text-xs tracking-wider cursor-pointer shadow-sm rounded-none
                ${isOutOfStock
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                  : !selectedSize
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : isLimitReached
                      ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed shadow-none'
                      : 'bg-[#fed403] hover:bg-[#e5be02] text-black active:scale-[0.99]'
                }`}
            >
              <ShoppingCart size={16} strokeWidth={2.5} />
              {isOutOfStock ? 'Нет в наличии' : cartLoading ? <InlineSpinner /> : !selectedSize
                ? 'Выберите размер' : isLimitReached ? 'Уже в корзине (Максимум)' : 'Добавить в корзину'}
            </button>
          </div>

          <div className="divide-y divide-gray-100">
            <AccordionItem
              title="Описание"
              isOpen={openSection === 'description'}
              onClick={() => toggleSection('description')}
            >
              <p className="text-[13px] text-gray-600 leading-relaxed whitespace-pre-line">
                {product.description || 'Официальная продукция Barca Store. Отличное качество материалов гарантирует комфорт во время тренировок и повседневного использования.'}
              </p>
            </AccordionItem>

            <AccordionItem
              title="Состав и уход"
              isOpen={openSection === 'composition'}
              onClick={() => toggleSection('composition')}
            >
              <ul className="text-[13px] text-gray-600 space-y-1.5 list-disc pl-4">
                <li>100% переработанный полиэстер</li>
                <li>Машинная стирка при температуре до 30°C</li>
                <li>Не использовать отбеливатель</li>
                <li>Гладить с изнаночной стороны на минимальной температуре</li>
              </ul>
            </AccordionItem>

            <AccordionItem
              title="Доставка и возврат"
              isOpen={openSection === 'shipping'}
              onClick={() => toggleSection('shipping')}
            >
              <div className="space-y-3 text-[13px] text-gray-600 pt-1">
                <div className="flex items-center gap-3">
                  <Truck size={16} className="text-fcb-blue shrink-0" />
                  <span>Быстрая курьерская доставка по всей стране.</span>
                </div>
                <div className="flex items-center gap-3">
                  <ShieldCheck size={16} className="text-green-600 shrink-0" />
                  <span>Возможность бесплатного возврата или обмена в течение 14 дней.</span>
                </div>
              </div>
            </AccordionItem>
          </div>

        </div>
      </div>
    </div>
  )
}

function AccordionItem({ title, isOpen, onClick, children }) {
  return (
    <div className="py-3">
      <button
        onClick={onClick}
        className="w-full py-1 flex items-center justify-between text-left group cursor-pointer"
      >
        <span className="text-[12px] font-bold uppercase tracking-wider text-gray-900 group-hover:text-fcb-blue transition-colors">
          {title}
        </span>
        {isOpen ? <Minus size={14} /> : <Plus size={14} />}
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-60 pt-3 pb-1' : 'max-h-0'}`}>
        {children}
      </div>
    </div>
  )
}