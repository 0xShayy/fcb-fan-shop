import { Link } from 'react-router-dom'
import logo from '../../assets/logo.svg'
import { User, ShoppingCart, Search } from 'lucide-react'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-fcb-dark-blue shadow-lg">

      <div className="max-w-7xl mx-auto px-4">

        <div className="flex items-center justify-between h-14">

          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src={logo} alt="FCB" className="w-9 h-9" />
            <span className="text-white font-bold text-lg">Barça Store</span>
          </Link>

          <nav className="flex items-center gap-7 text-sm text-white/90">
            <Link to="/collections/bestsellers" className="hover:text-fcb-gold transition-colors">Бестселлеры</Link>
            <Link to="/collections/game-kits" className="hover:text-fcb-gold transition-colors">Игровая форма</Link>
            <Link to="/collections/training-kits" className="hover:text-fcb-gold transition-colors">Тренировочная форма</Link>
          </nav>

          <div className="flex items-center gap-4">
            <button className="text-white/90 hover:text-fcb-gold transition-colors">
              <Search size={22} />
            </button>
            <Link to="/profile" className="text-white/90 hover:text-fcb-gold transition-colors">
              <User size={22} />
            </Link>
            <Link to="/cart" className="text-white/90 hover:text-fcb-gold transition-colors relative">
              <ShoppingCart size={22} />
            </Link>
          </div>

        </div>

      </div>
    </header>
  )
}
