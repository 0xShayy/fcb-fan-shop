import { createContext, useContext, useState, useEffect } from 'react'
import * as favoriteService from '../services/favouriteService'
import { toast } from 'react-toastify'

const FavoriteContext = createContext(null)

export function FavoriteProvider({ children }) {
    const [favorites, setFavorites] = useState([])
    const [loading, setLoading] = useState(false)

    const fetchFavorites = async () => {
        if (!localStorage.getItem('token')) return

        try {
            const data = await favoriteService.getFavorites()
            setFavorites(data || [])
        } catch (error) {
            console.error('Ошибка при загрузке избранного:', error)
        }
    }

    useEffect(() => {
        fetchFavorites()
    }, [])

    const toggleFavorite = async (productId) => {
        if (!localStorage.getItem('token')) {
            toast.error('Для добавления в избранное необходимо войти в аккаунт!')
            return
        }

        setLoading(true)
        try {
            const res = await favoriteService.toggleFavoriteOnServer(productId)
            
            await fetchFavorites()

            if (res.isFavorite) {
                toast.success('Товар добавлен в избранное', { position: "bottom-right", autoClose: 2000 })
            } else {
                toast.info('Товар удален из избранного', { position: "bottom-right", autoClose: 2000 })
            }
        } catch (error) {
            const msg = error.response?.data?.message || 'Не удалось изменить статус избранного'
            toast.error(msg)
        } finally {
            setLoading(false)
        }
    }

    const isProductFavorite = (productId) => {
        return favorites.some(item => item.id === productId)
    }

    const totalFavoritesCount = favorites.length

    return (
            <FavoriteContext.Provider value={{
                favorites,
                loading,
                toggleFavorite,
                isFavorite: isProductFavorite,
                fetchFavorites,
                totalFavoritesCount
            }}>
                {children}
            </FavoriteContext.Provider>
    )
}

export const useFavorites = () => useContext(FavoriteContext)