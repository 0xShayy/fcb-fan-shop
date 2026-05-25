import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { getAll as fetchAllAddresses } from '../services/addressService';
import * as orderService from '../services/orderService';
import FormField from '../components/auth/FormField';
import Button from '../components/ui/Button';
import { toast } from 'react-toastify';
import { MapPin, ArrowLeft, ShoppingBag, CheckCircle } from 'lucide-react';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, totalCartPrice, totalItemsCount, fetchCart } = useCart();
  
  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    addressId: ''
  });

  useEffect(() => {
    setAddressesLoading(true);
    fetchAllAddresses()
      .then(data => {
        setAddresses(data);
        const defaultAddr = data.find(a => a.isDefault) || data[0];
        if (defaultAddr) {
          setForm(prev => ({ ...prev, addressId: defaultAddr.id.toString() }));
        }
      })
      .catch(err => {
        console.error('Не удалось загрузить адреса для заказа:', err);
        toast.error('Ошибка при загрузке сохраненных адресов');
      })
      .finally(() => setAddressesLoading(false));
  }, []);

  useEffect(() => {
    if (cart && cart.items?.length === 0) {
      navigate('/cart');
    }
  }, [cart, navigate]);

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.addressId) {
      toast.error('Пожалуйста, выберите адрес доставки');
      return;
    }

    setLoading(true);
    try {
      await orderService.placeOrder({
        name: form.name,
        phone: form.phone,
        addressId: Number(form.addressId)
      });
      
      toast.success('Заказ успешно оформлен! Спасибо за покупку.', {
        position: "bottom-right",
        autoClose: 5000
      });
      
      await fetchCart(); 
      navigate('/profile');
    } catch (error) {
      const serverMessage = error.response?.data?.message || 'Не удалось оформить заказ';
      toast.error(serverMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!cart || cart.items?.length === 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-6">
        <Link to="/cart" className="inline-flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-fcb-blue transition-colors">
          <ArrowLeft size={14} /> Назад в корзину
        </Link>
      </div>

      <h1 className="text-2xl font-semibold text-gray-900 border-b border-gray-200 pb-5 mb-8">
        Оформление заказа
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <h2 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-100 pb-2">
              Данные получателя
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                id="checkout-name"
                label="Имя получателя"
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Иван Иванов"
                required
              />

              <FormField
                id="checkout-phone"
                label="Контактный телефон"
                type="tel"
                value={form.phone}
                onChange={handleChange('phone')}
                placeholder="+375 (29) xxx xx xx"
                required
              />
            </div>

            <h2 className="text-lg font-semibold text-gray-900 mt-8 mb-4 border-b border-gray-100 pb-2">
              Адрес доставки
            </h2>

            {addressesLoading ? (
              <p className="text-sm text-gray-500 py-4">Загрузка ваших адресов...</p>
            ) : addresses.length === 0 ? (
              <div className="border border-dashed border-gray-200 rounded-lg p-6 text-center space-y-4">
                <p className="text-sm text-gray-500">У вас еще нет сохраненных адресов доставки в профиле.</p>
                <Link to="/profile/addresses">
                  <Button type="button" variant="main" size="medium">
                    Добавить адрес в профиле
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer ${
                      form.addressId === addr.id.toString()
                        ? 'border-fcb-dark-blue bg-blue-50/20 ring-1 ring-fcb-dark-blue'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="checkoutAddressId"
                      value={addr.id.toString()}
                      checked={form.addressId === addr.id.toString()}
                      onChange={handleChange('addressId')}
                      className="mt-1 h-4 w-4 text-fcb-dark-blue border-gray-300 focus:ring-fcb-dark-blue accent-fcb-dark-blue"
                    />
                    <div className="flex gap-3">
                      <div className={`p-2 rounded-full h-fit shrink-0 ${
                        addr.isDefault ? 'bg-fcb-dark-blue text-white' : 'bg-gray-100 text-gray-400'
                      }`}>
                        <MapPin size={16} />
                      </div>
                      <div className="text-sm">
                        <div className="font-semibold text-gray-900 flex items-center gap-2">
                          {addr.city}, {addr.country}
                          {addr.isDefault && (
                            <span className="text-[9px] bg-fcb-dark-blue text-white px-2 py-0.5 rounded-full uppercase font-bold tracking-wider">
                              Основной
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{addr.addressLine}</p>
                        {addr.postalCode && <p className="text-xs text-gray-400 mt-0.5">Индекс: {addr.postalCode}</p>}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            <div className="pt-4 border-t border-gray-100 flex justify-end">
              <Button 
                type="submit" 
                variant="main" 
                disabled={loading || addresses.length === 0} 
                size="large"
                className="w-full sm:w-auto px-8"
              >
                {loading ? 'Оформление заказ...' : 'Подтвердить заказ'}
              </Button>
            </div>
          </form>
        </div>

        <aside className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
            <h2 className="text-base font-semibold text-gray-900 border-b border-gray-100 pb-3">
              Состав заказа
            </h2>
            
            <div className="divide-y divide-gray-100 max-h-60 overflow-y-auto pr-1">
              {cart.items.map((item) => {
                const product = item.variant?.product;
                if (!product) return null;
                return (
                  <div key={item.id} className="py-3 flex justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 truncate">{product.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">Размер: {item.variant.size} × {item.quantity}</p>
                    </div>
                    <span className="font-semibold text-gray-900 shrink-0">
                      {(Number(product.price) * item.quantity).toLocaleString('de-DE')} €
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-gray-100 pt-4 space-y-3">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Всего товаров ({totalItemsCount})</span>
                <span className="text-gray-900 font-medium">{totalCartPrice.toLocaleString('de-DE')} €</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500 items-center">
                <span>Доставка</span>
                <span className="text-xs bg-green-50 text-green-700 border border-green-100 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">Бесплатно</span>
              </div>
              <div className="border-t border-gray-100 pt-4 flex justify-between items-baseline">
                <span className="text-sm font-semibold text-gray-900">Итого к оплате:</span>
                <span className="text-2xl font-bold text-fcb-dark-blue">{totalCartPrice.toLocaleString('de-DE')} €</span>
              </div>
            </div>
          </div>
        </aside>

      </div>
    </div>
  );
}