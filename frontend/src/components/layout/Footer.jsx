import { Link } from 'react-router-dom'
import logo from '../../assets/logo.svg'

export default function Footer() {
  return (
    <footer className="bg-fcb-dark-blue text-white/70 text-sm">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">

          <div>
            <div className="flex items-center gap-2 mb-4">
              <img src={logo} alt="FCB" className="w-8 h-8" />
              <span className="text-white font-bold">Barça Store</span>
            </div>
            <p className="text-white/50">Més que un club</p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-3">Каталог</h3>
            <ul className="space-y-2">
              <li><Link to="/collections/bestsellers" className="hover:text-white transition-colors">Бестселлеры</Link></li>
              <li><Link to="/collections/game-kits" className="hover:text-white transition-colors">Игровая форма</Link></li>
              <li><Link to="/collections/training-kits" className="hover:text-white transition-colors">Тренировочная форма</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-3">Контакты</h3>
            <ul className="space-y-2">
              <li>+375 (xx) xxx xx xx</li>
              <li>info@barcastore.by</li>
            </ul>
          </div>

        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between text-xs text-white/40">
          <span>© 2026 Barça Store</span>
        </div>
      </div>
    </footer>
  )
}
