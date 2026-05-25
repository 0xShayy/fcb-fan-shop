import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react'
import { toast } from 'react-toastify'
import ConfirmModal from '../components/ui/ConfirmModal' 

export default function CartPage() {
    const navigate = useNavigate()
    const { cart, updateQuantity, removeItem, totalCartPrice, totalItemsCount } = useCart()

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [itemToDelete, setItemToDelete] = useState(null)
    const [isDeleteLoading, setIsDeleteLoading] = useState(false)

    if (!cart || cart.items.length === 0) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
                <div className="flex justify-center">
                    <ShoppingBag size={48} className="text-gray-300" />
                </div>
                <h1 className="text-xl font-black uppercase tracking-tight text-gray-900">Ваша корзина пуста</h1>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Похоже, вы еще ничего не добавили в свой заказ.
                </p>
                <div className="pt-4">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 bg-gray-950 hover:bg-gray-800 text-white px-6 py-3 text-xs font-bold uppercase tracking-widest transition-colors rounded-none"
                    >
                        В каталог <ArrowRight size={14} />
                    </Link>
                </div>
            </div>
        )
    }

    const handleOpenDeleteModal = (item) => {
        setItemToDelete(item)
        setIsDeleteModalOpen(true)
    }

    const handleCloseDeleteModal = () => {
        setIsDeleteModalOpen(false)
        setItemToDelete(null)
    }

    const handleConfirmDelete = async () => {
        if (!itemToDelete) return

        setIsDeleteLoading(true)
        try {
            const productName = itemToDelete.variant?.product?.name || 'Товар'
            const productSize = itemToDelete.variant?.size || ''
            
            await removeItem(itemToDelete.id)
            
            toast.success(`${productName} (Размер: ${productSize}) удален из корзины`)
            handleCloseDeleteModal()
        } catch (error) {
            console.error(error)
            toast.error('Не удалось удалить товар из корзины')
        } finally {
            setIsDeleteLoading(false)
        }
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            <h1 className="text-2xl font-black uppercase tracking-tight text-gray-900 border-b border-gray-200 pb-5 mb-8">
                Ваша корзина <span className="text-gray-400 font-bold text-sm">({totalItemsCount})</span>
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">

                <div className="border border-gray-200 bg-white divide-y divide-gray-100">
                    {cart.items.map((item) => {
                        const product = item.variant?.product
                        if (!product) return null

                        const imageSrc = product.images && product.images.length > 0 ? product.images[0] : ''

                        return (
                            <div key={item.id} className="p-4 sm:p-6 flex gap-4 sm:gap-6 items-center">
                                <div className="w-20 h-24 sm:w-24 sm:h-28 bg-gray-50 border border-gray-100 flex-shrink-0">
                                    {imageSrc && (
                                        <img src={imageSrc} alt={product.name} className="w-full h-full object-cover" />
                                    )}
                                </div>

                                <div className="flex-1 min-w-0 space-y-1">
                                    <Link
                                        to={`/product/${product.id}`}
                                        className="font-black uppercase text-xs sm:text-sm tracking-tight text-gray-900 hover:underline block truncate"
                                    >
                                        {product.name}
                                    </Link>
                                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                                        Размер: <span className="text-gray-900 font-black">{item.variant.size}</span>
                                    </p>
                                    <p className="text-xs font-black text-gray-900 sm:hidden pt-1">
                                        {Number(product.price).toLocaleString('de-DE')} €
                                    </p>
                                </div>

                                <div className="flex items-center border border-gray-200 rounded-none bg-white">
                                    <button
                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                        className="p-1.5 sm:p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                                    >
                                        <Minus size={12} />
                                    </button>
                                    <span className="w-8 text-center text-xs font-bold text-gray-900 select-none">
                                        {item.quantity}
                                    </span>
                                    <button
                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                        className="p-1.5 sm:p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                                    >
                                        <Plus size={12} />
                                    </button>
                                </div>

                                <div className="w-24 text-right hidden sm:block">
                                    <span className="text-sm font-black text-gray-900">
                                        {(Number(product.price) * item.quantity).toLocaleString('de-DE')} €
                                    </span>
                                </div>

                                <button
                                    onClick={() => handleOpenDeleteModal(item)}
                                    className="text-gray-300 hover:text-red-600 p-2 transition-colors cursor-pointer"
                                    title="Удалить товар"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        )
                    })}
                </div>

                <aside className="border border-gray-200 p-6 bg-white space-y-6">
                    <h2 className="text-xs font-black uppercase tracking-widest text-gray-900 border-b border-gray-100 pb-3">
                        Детали заказа
                    </h2>

                    <div className="space-y-3">
                        <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-wider">
                            <span>Товары ({totalItemsCount})</span>
                            <span className="text-gray-900 font-medium">{totalCartPrice.toLocaleString('de-DE')} €</span>
                        </div>
                        <div className="flex justify-between text-xs font-bold text-gray-400 uppercase tracking-wider">
                            <span>Доставка</span>
                            <span className="text-green-600 font-black uppercase tracking-widest text-[10px] bg-green-50 px-1.5 py-0.5">
                                Бесплатно
                            </span>
                        </div>

                        <div className="border-t border-gray-100 pt-4 flex justify-between items-baseline">
                            <span className="text-xs font-black uppercase tracking-wider text-gray-900">Итого:</span>
                            <span className="text-xl font-black text-gray-900">
                                {totalCartPrice.toLocaleString('de-DE')} €
                            </span>
                        </div>
                    </div>

                    <button
                        onClick={() => navigate('/checkout')}
                        className="w-full bg-gray-950 hover:bg-gray-800 text-white py-3.5 text-xs font-bold uppercase tracking-widest transition-colors rounded-none cursor-pointer text-center shadow-sm"
                    >
                        Оформить заказ
                    </button>

                    <div className="text-center">
                        <Link
                            to="/"
                            className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-gray-950 transition-colors"
                        >
                            ← Продолжить покупки
                        </Link>
                    </div>
                </aside>

            </div>

            <ConfirmModal 
                isOpen={isDeleteModalOpen}
                onClose={handleCloseDeleteModal}
                onConfirm={handleConfirmDelete}
                title="Удаление товара"
                message={`Вы уверены, что хотите удалить ${itemToDelete?.variant?.product?.name || 'этот товар'} (Размер: ${itemToDelete?.variant?.size || ''}) из корзины?`}
                confirmText="Удалить"
                variant="danger"
                loading={isDeleteLoading}
            />
        </div>
    )
}