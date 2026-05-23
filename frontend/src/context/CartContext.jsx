import { createContext, useContext, useState, useEffect } from 'react'
import * as cartService from '../services/cartService'
import { toast } from 'react-toastify'

const CartContext = createContext(null)

export function CartProvider({ children }) {
    const [cart, setCart] = useState(null)
    const [loading, setLoading] = useState(false)

    const fetchCart = async () => {
        if (!localStorage.getItem('token')) return

        try {
            const data = await cartService.getCart()
            setCart(data)
        } catch (error) {
            console.error('Ошибка при загрузке корзины:', error)
        }
    }

    useEffect(() => {
        fetchCart()
    }, [])

    const addItem = async (productId, size, quantity = 1) => {
        setLoading(true)
        try {
            await cartService.addToCart(productId, size, quantity)
            await fetchCart()
        } catch (error) {
            const serverMessage = error.response?.data?.message || 'Не удалось добавить товар'

            throw error
        } finally {
            setLoading(false)
        }
    }

    const updateQuantity = async (cartItemId, newQuantity) => {
        try {
            setCart(prev => {
                if (!prev) return null
                const updatedItems = prev.items.map(item =>
                    item.id === cartItemId ? { ...item, quantity: newQuantity } : item
                ).filter(item => item.quantity > 0)
                return { ...prev, items: updatedItems }
            })

            await cartService.updateCartItemQuantity(cartItemId, newQuantity)
            await fetchCart()
        } catch (error) {
            alert(error.response?.data?.message || 'Ошибка обновления количества')
            await fetchCart()
        }
    }

    const removeItem = async (cartItemId) => {
        try {
            setCart(prev => {
                if (!prev) return null
                return { ...prev, items: prev.items.filter(item => item.id !== cartItemId) }
            })
            await cartService.removeFromCart(cartItemId)
            await fetchCart()
        } catch (error) {
            console.error('Не удалось удалить товар:', error)
            await fetchCart()
        }
    }

    const totalItemsCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0

    const totalCartPrice = cart?.items?.reduce((sum, item) => {
        const price = Number(item.variant?.product?.price || 0)
        return sum + (price * item.quantity)
    }, 0) || 0

    return (
        <CartContext.Provider value={{
            cart,
            loading,
            addItem,
            updateQuantity,
            removeItem,
            fetchCart,
            totalItemsCount,
            totalCartPrice
        }}>
            {children}
        </CartContext.Provider>
    )
}

export const useCart = () => useContext(CartContext)