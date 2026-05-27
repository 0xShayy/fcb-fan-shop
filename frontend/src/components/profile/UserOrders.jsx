import { useState, useEffect } from 'react'
import * as orderService from '../../services/orderService'
import { toast } from 'react-toastify'
import { ShoppingBag, ChevronDown, ChevronUp, Calendar, MapPin, Phone, Ban } from 'lucide-react'
import Button from '../ui/Button'
import ConfirmModal from '../ui/ConfirmModal'

function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const statusMapping = {
  PENDING: { label: 'В обработке', className: 'bg-amber-50 text-amber-700 border-amber-100' },
  PROCESSING: { label: 'Собирается', className: 'bg-blue-50 text-blue-700 border-blue-100' },
  SHIPPED: { label: 'Отправлен', className: 'bg-indigo-50 text-indigo-700 border-indigo-100' },
  DELIVERED: { label: 'Доставлен', className: 'bg-green-50 text-green-700 border-green-100' },
  CANCELLED: { label: 'Отменён', className: 'bg-red-50 text-red-600 border-red-100 line-through/none' }, // <-- Новый статус
}

export default function UserOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedOrderId, setExpandedOrderId] = useState(null)

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
  const [orderToCancel, setOrderToCancel] = useState(null)
  const [cancelLoading, setCancelLoading] = useState(false)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const data = await orderService.getMyOrders()
      setOrders(data)
    } catch (error) {
      console.error('Не удалось загрузить историю заказов:', error)
      toast.error('Ошибка при загрузке истории заказов')
    } finally {
      setLoading(false)
    }
  }

  const toggleExpand = (orderId) => {
    setExpandedOrderId(prev => (prev === orderId ? null : orderId))
  }

  const openCancelModal = (e, orderId) => {
    e.stopPropagation() 
    setOrderToCancel(orderId)
    setIsCancelModalOpen(true)
  }

  const handleCancelConfirm = async () => {
    if (!orderToCancel) return
    setCancelLoading(true)
    try {
      await orderService.cancelOrder(orderToCancel)
      toast.success('Заказ успешно отменён')
      setIsCancelModalOpen(false)
      setOrderToCancel(null)
      await fetchOrders() 
    } catch (error) {
      const serverMessage = error.response?.data?.message || 'Не удалось отменить заказ'
      toast.error(serverMessage)
    } finally {
      setCancelLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center py-12">
        <p className="text-sm text-gray-500 font-medium">Загрузка истории заказов...</p>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center space-y-3">
        <div className="flex justify-center text-gray-300"><ShoppingBag size={40} /></div>
        <h2 className="text-xl font-semibold text-gray-900">Заказы</h2>
        <p className="text-sm text-gray-500">Вы еще не совершали покупок :(</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
      <h2 className="text-xl font-semibold text-gray-900 border-b border-gray-50 pb-4">
        История заказов <span className="text-gray-400 text-sm font-medium">({orders.length})</span>
      </h2>

      <div className="space-y-4">
        {orders.map((order) => {
          const isExpanded = expandedOrderId === order.id
          const status = statusMapping[order.status] || { label: order.status, className: 'bg-gray-50 text-gray-700 border-gray-100' }

          return (
            <div 
              key={order.id} 
              className={`border rounded-xl transition-all overflow-hidden ${
                isExpanded ? 'border-fcb-dark-blue ring-1 ring-fcb-dark-blue bg-blue-50/5' : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div 
                onClick={() => toggleExpand(order.id)}
                className="p-4 sm:p-5 flex flex-wrap gap-4 justify-between items-center cursor-pointer select-none"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-sm text-gray-900">Заказ №{order.id}</span>
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 border rounded-full ${status.className}`}>
                      {status.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Calendar size={12} />
                    <span>{formatDate(order.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {order.status === 'PENDING' && (
                    <Button 
                      variant="ghost" 
                      size="small" 
                      icon={Ban} 
                      iconSize={14}
                      onClick={(e) => openCancelModal(e, order.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50/50 border-red-200"
                    >
                      Отменить
                    </Button>
                  )}

                  <div className="text-right">
                    <span className="text-xs text-gray-400 block">Сумма</span>
                    <span className="font-bold text-base text-fcb-dark-blue">
                      {Number(order.totalPrice).toLocaleString('de-DE')} €
                    </span>
                  </div>
                  <div className="text-gray-400 p-1.5 rounded-full bg-gray-50">
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-gray-100 bg-white p-4 sm:p-5 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50/50 rounded-xl p-4 border border-gray-100 text-sm">
                    <div className="space-y-2">
                      <div className="font-semibold text-[10px] uppercase tracking-wider text-gray-400">Получатель</div>
                      <div className="text-gray-900 font-medium">{order.name}</div>
                      <div className="flex items-center gap-2 text-xs text-gray-500"><Phone size={12} /> {order.phone}</div>
                    </div>
                    <div className="space-y-2">
                      <div className="font-semibold text-[10px] uppercase tracking-wider text-gray-400">Адрес доставки</div>
                      <div className="flex items-start gap-2 text-gray-700 font-medium">
                        <MapPin size={14} className="text-fcb-blue mt-0.5 shrink-0" />
                        <span>{order.deliveryAddress}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="font-semibold text-[10px] uppercase tracking-wider text-gray-400 mb-1">Товары в заказе</div>
                    <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
                      {order.items.map((item) => {
                        const product = item.variant?.product
                        if (!product) return null
                        const imageSrc = product.images && product.images.length > 0 ? product.images[0] : ''

                        return (
                          <div key={item.id} className="p-3 sm:p-4 flex gap-4 items-center bg-white">
                            <div className="w-14 h-16 bg-gray-50 border border-gray-100 rounded-lg overflow-hidden shrink-0">
                              {imageSrc && <img src={imageSrc} alt={product.name} className="w-full h-full object-cover" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-sm text-gray-900 truncate">{product.name}</h4>
                              <p className="text-xs text-gray-400 mt-0.5">
                                Размер: <span className="text-gray-800 font-medium">{item.variant.size}</span>
                                <span className="mx-2 text-gray-200">|</span>
                                Кол-во: <span className="text-gray-800 font-medium">{item.quantity} шт.</span>
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-xs text-gray-400 block">{item.quantity} × {Number(item.price).toLocaleString('de-DE')} €</span>
                              <span className="font-semibold text-sm text-gray-900">{(Number(item.price) * item.quantity).toLocaleString('de-DE')} €</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <ConfirmModal 
        isOpen={isCancelModalOpen}
        onClose={() => { setIsCancelModalOpen(false); setOrderToCancel(null); }}
        onConfirm={handleCancelConfirm}
        title="Отмена заказа"
        message="Вы уверены, что хотите отменить этот заказ? Все зарезервированные товары вернутся на склад."
        confirmText="Да, отменить"
        variant="danger"
        loading={cancelLoading}
      />
    </div>
  )
}