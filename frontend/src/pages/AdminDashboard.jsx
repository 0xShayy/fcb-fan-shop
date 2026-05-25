import { useState } from 'react'
import { Package, Layers, ClipboardList } from 'lucide-react' 
import AdminProducts from '../components/admin/AdminProducts'
import AdminCategories from '../components/admin/AdminCategories'
import AdminOrders from '../components/admin/AdminOrders' 

const tabs = [
  { id: 'products', label: 'Управление товарами', icon: Package },
  { id: 'categories', label: 'Управление категориями', icon: Layers },
  { id: 'orders', label: 'Управление заказами', icon: ClipboardList }, 
]

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('products')

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8 border-b border-gray-200 pb-5">
        <h1 className="text-3xl font-bold text-gray-900">Панель администратора</h1>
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
          {activeTab === 'products' && <AdminProducts />}
          {activeTab === 'categories' && <AdminCategories />}
          {activeTab === 'orders' && <AdminOrders />} 
        </div>
      </div>
    </div>
  )
}