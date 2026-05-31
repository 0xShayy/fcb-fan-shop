import { Link } from 'react-router-dom'
import logo from '../assets/logo.svg' 

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
      <img src={logo} alt="FCB" className="w-24 h-24 mb-6 animate-pulse" />
      
      <h1 className="text-7xl font-black text-fcb-dark-blue tracking-tighter mb-2">
        404
      </h1>
      
      <h2 className="text-xl font-bold text-gray-900 uppercase tracking-wide mb-4">
        Страница не найдена
      </h2>
      <p className="text-gray-500 max-w-md mb-8 text-sm leading-relaxed">
        Возможно, в адресе допущена ошибка. Попробуйте вернуться на главную.
      </p>

      <Link 
        to="/" 
        className="bg-[#fed403] hover:bg-[#e5be02] text-black font-black text-xs uppercase tracking-widest px-8 py-3.5 transition-colors shadow-sm rounded-none"
      >
        На главную
      </Link>
    </div>
  )
}