import api from './api'

export const getCart = async () => {
  const { data } = await api.get('/cart')
  return data.cart
}

export const addToCart = async (productId, size, quantity = 1) => {
  const { data } = await api.post('/cart/add', { productId, size, quantity })
  return data.item
}

export const updateCartItemQuantity = async (cartItemId, quantity) => {
  const { data } = await api.put(`/cart/item/${cartItemId}`, { quantity })
  return data.item
}

export const removeFromCart = async (cartItemId) => {
  const { data } = await api.delete(`/cart/item/${cartItemId}`)
  return data
}