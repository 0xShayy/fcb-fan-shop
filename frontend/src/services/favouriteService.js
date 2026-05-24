import api from './api' 

export const getFavorites = async () => {
  const { data } = await api.get('/favourites')
  return data.products
}

export const toggleFavoriteOnServer = async (productId) => {
  const { data } = await api.post('/favourites/toggle', { productId })
  return data 
}