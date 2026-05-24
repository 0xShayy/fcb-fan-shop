import { Link } from 'react-router-dom'
import { useFavorites } from '../context/FavouriteContext'
import { Heart, ArrowRight } from 'lucide-react'
import ProductCard from '../components/products/ProductCard' 

export default function FavoritesPage() {
    const { favorites, totalFavoritesCount, loading } = useFavorites()

    if (loading && favorites.length === 0) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs font-bold uppercase tracking-widest text-gray-400">
                Загрузка избранного...
            </div>
        )
    }

    if (favorites.length === 0) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
                <div className="flex justify-center">
                    <Heart size={48} className="text-gray-200" />
                </div>
                <h1 className="text-xl font-black uppercase tracking-tight text-gray-900">Список избранного пуст</h1>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Вы еще не сохранили ни одного товара.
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

    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            <h1 className="text-2xl font-black uppercase tracking-tight text-gray-900 border-b border-gray-200 pb-5 mb-8">
                Избранные товары <span className="text-gray-400 font-bold text-sm">({totalFavoritesCount})</span>
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {favorites.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </div>
    )
}