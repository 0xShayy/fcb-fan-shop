import { NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'
import logo from '../../assets/logo.svg'
import { User, ShoppingCart, Search, ShieldAlert } from 'lucide-react' 
import { useAuth } from '../../context/AuthContext' 
import { getAllCategories } from '../../services/categoryService'

function navLinkClass({ isActive }) {
  return `relative transition-colors hover:text-fcb-gold ${
    isActive ? 'text-fcb-gold after:absolute after:bottom-[-4px] after:left-0 after:right-0 after:h-[2px] after:bg-fcb-gold after:rounded-full' : 'text-white/90'
  }`
}

function iconLinkClass({ isActive }) {
  return `relative transition-colors hover:text-fcb-gold ${
    isActive ? 'text-fcb-gold after:absolute after:bottom-[-4px] after:left-1/2 after:-translate-x-1/2 after:w-5 after:h-[2px] after:bg-fcb-gold after:rounded-full' : 'text-white/90'
  }`
}

export default function Header() {
  const { user } = useAuth()

  const [categories, setCategories] = useState([])

  useEffect(() => {
    const fetchHeaderCategories = async () => {
      try {
        const data = await getAllCategories()
        setCategories(data || [])
      } catch (error) {
        console.error('Ошибка при загрузке категорий в шапку:', error)
      }
    }
    fetchHeaderCategories()
  }, [])

  return (
    <header className="sticky top-0 z-50 bg-fcb-dark-blue shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">

          <NavLink to="/" className="flex items-center gap-2 shrink-0">
            <img src={logo} alt="FCB" className="w-9 h-9" />
            <span className="text-white font-bold text-lg">Barça Store</span>
          </NavLink>

          <nav className="flex items-center gap-7 text-sm">
            {categories.length === 0 ? (
              <span className="text-white/50 text-xs">Загрузка...</span>
            ) : (
              categories.map((cat) => (
                <NavLink 
                  key={cat.id} 
                  to={`/category/${cat.id}`} 
                  className={navLinkClass}
                >
                  {cat.name}
                </NavLink>
              ))
            )}
          </nav>

          <div className="flex items-center gap-4">
            <button className="text-white/90 hover:text-fcb-gold transition-colors">
              <Search size={22} />
            </button>
            
            {user?.role === 'ADMIN' && (
              <NavLink to="/admin" className={iconLinkClass} title="Панель администратора" end>
                <ShieldAlert size={22}/>
              </NavLink>
            )}

            <NavLink to="/profile" className={iconLinkClass} end>
              <User size={22} />
            </NavLink>
            <NavLink to="/cart" className={iconLinkClass} end>
              <ShoppingCart size={22} />
            </NavLink>
          </div>

        </div>
      </div>
    </header>
  )
}