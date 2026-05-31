import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Package, MapPin, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import UserInformation from '../components/profile/UserInformation'
import UserOrders from '../components/profile/UserOrders'
import UserAddresses from '../components/profile/UserAddresses'
import Button from '../components/ui/Button'
import ConfirmModal from '../components/ui/ConfirmModal'

const tabs = [
  { id: 'info', label: 'Информация', icon: User },
  { id: 'orders', label: 'Заказы', icon: Package },
  { id: 'addresses', label: 'Адреса доставки', icon: MapPin },
]

export default function Profile() {
  const [activeTab, setActiveTab] = useState('info')
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)

  const handleLogoutConfirm = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Личный кабинет</h1>
        <Button icon={LogOut} iconSize={18} variant='danger' onClick={() => setIsLogoutModalOpen(true)} size='medium'>
          Выход
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-8">

        <aside className="w-full md:w-64 shrink-0">
          <nav className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full cursor-pointer flex items-center gap-3 px-5 py-3.5 text-sm font-medium transition-colors border-l-3
                    ${isActive
                      ? 'bg-fcb-blue/5 text-fcb-blue border-l-fcb-blue'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 border-l-transparent'
                    }`}
                >
                  <Icon size={18} className={isActive ? 'text-fcb-blue' : 'text-gray-400'} />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </aside>


        <div className="flex-1 min-w-0">
          {activeTab === 'info' && <UserInformation />}
          {activeTab === 'orders' && <UserOrders />}
          {activeTab === 'addresses' && <UserAddresses />}
        </div>
      </div>
      <ConfirmModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogoutConfirm}
        title="Выход из аккаунта"
        message="Вы уверены, что хотите выйти из личного кабинета?"
        confirmText="Выйти"
        variant="warning"
      />
    </div>
  )
}
