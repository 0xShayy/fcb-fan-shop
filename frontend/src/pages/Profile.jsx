import { useState } from 'react'
import { User, Package, MapPin } from 'lucide-react'
import UserInformation from '../components/profile/UserInformation'
import UserOrders from '../components/profile/UserOrders'
import UserAddresses from '../components/profile/UserAddresses'

const tabs = [
  { id: 'info', label: 'Информация', icon: User },
  { id: 'orders', label: 'Заказы', icon: Package },
  { id: 'addresses', label: 'Адреса доставки', icon: MapPin },
]

export default function Profile() {
  const [activeTab, setActiveTab] = useState('info')

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Личный кабинет</h1>

      <div className="flex gap-8">

        <aside className="w-64 shrink-0">
          <nav className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm font-medium transition-colors border-l-3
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
    </div>
  )
}
