import { NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'
import logo from '../../assets/logo.svg'
import { User, ShoppingCart, ShieldAlert, Heart, Menu, X } from 'lucide-react' 
import { useAuth } from '../../context/AuthContext' 
import { getAllCategories } from '../../services/categoryService'

function navLinkClass({ isActive }) {
  return `relative transition-colors hover:text-fcb-gold ${
    isActive ? 'text-fcb-gold lg:after:absolute lg:after:bottom-[-4px] lg:after:left-0 lg:after:right-0 lg:after:h-[2px] lg:after:bg-fcb-gold lg:after:rounded-full' : 'text-white/90'
  }`
}

function iconLinkClass({ isActive }) {
  return `relative transition-colors hover:text-fcb-gold ${
    isActive ? 'text-fcb-gold after:absolute after:bottom-[-4px] after:left-1/2 after:-translate-x-1/2 after:w-5 after:h-[2px] after:bg-fcb-gold after:rounded-full' : 'text-white/90'
  }`
}

function mobileMenuLinkClass({ isActive }) {
  return `flex items-center gap-3 py-2 transition-colors hover:text-fcb-gold ${
    isActive ? 'text-fcb-gold font-medium' : 'text-white/90'
  }`
}

export default function Header() {
  const { user } = useAuth()
  const [categories, setCategories] = useState([])
  const [isOpen, setIsOpen] = useState(false)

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

  const handleLinkClick = () => {
    setIsOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 bg-fcb-dark-blue shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">

          <NavLink to="/" className="flex items-center gap-2 shrink-0" onClick={handleLinkClick}>
            <img src={logo} alt="FCB" className="w-9 h-9" />
            <span className="text-white font-bold text-lg">Barça Store</span>
          </NavLink>

          <nav className="hidden md:flex items-center gap-7 text-sm">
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
            
            {/* ИСПРАВЛЕНО: Добавлен явный класс text-white/90 в обертку каждой десктопной иконки */}
            {user?.role === 'ADMIN' && (
              <NavLink 
                to="/admin" 
                className={({ isActive }) => `${iconLinkClass({ isActive })} hidden md:inline-flex text-white/90`} 
                title="Панель администратора" 
                end
              >
                <ShieldAlert size={22}/>
              </NavLink>
            )}
            
            <NavLink 
              to="/favourites" 
              className={({ isActive }) => `${iconLinkClass({ isActive })} hidden md:inline-flex text-white/90`} 
              end
            >
              <Heart size={22} />
            </NavLink>
            
            <NavLink 
              to="/profile" 
              className={({ isActive }) => `${iconLinkClass({ isActive })} hidden md:inline-flex text-white/90`} 
              end
            >
              <User size={22} />
            </NavLink>

            <NavLink 
              to="/cart" 
              className={({ isActive }) => `${iconLinkClass({ isActive })} text-white/90`} 
              end 
              onClick={handleLinkClick}
            >
              <ShoppingCart size={22} />
            </NavLink>

            <button 
              onClick={() => setIsOpen(!isOpen)} 
              className="text-white/90 hover:text-fcb-gold md:hidden focus:outline-none ml-1"
              aria-label="Переключить меню"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-fcb-dark-blue border-t border-white/10 animate-fadeIn px-4 py-4 flex flex-col gap-5">
          
          <nav className="flex flex-col gap-4 text-sm font-medium border-b border-white/10 pb-4">
            <span className="text-white/40 text-xs uppercase tracking-wider">Категории</span>
            {categories.length === 0 ? (
              <span className="text-white/50 text-xs">Загрузка...</span>
            ) : (
              categories.map((cat) => (
                <NavLink 
                  key={cat.id} 
                  to={`/category/${cat.id}`} 
                  className={navLinkClass}
                  onClick={handleLinkClick}
                >
                  {cat.name}
                </NavLink>
              ))
            )}
          </nav>

          <div className="flex flex-col gap-3 text-sm">
            <span className="text-white/40 text-xs uppercase tracking-wider">Личный кабинет</span>
            
            {user?.role === 'ADMIN' && (
              <NavLink to="/admin" className={mobileMenuLinkClass} onClick={handleLinkClick} end>
                <ShieldAlert size={20} />
                <span>Админ-панель</span>
              </NavLink>
            )}
            
            <NavLink to="/favourites" className={mobileMenuLinkClass} onClick={handleLinkClick} end>
              <Heart size={20} />
              <span>Избранное</span>
            </NavLink>

            <NavLink to="/profile" className={mobileMenuLinkClass} onClick={handleLinkClick} end>
              <User size={20} />
              <span>Профиль</span>
            </NavLink>
          </div>

        </div>
      )}
    </header>
  )
}