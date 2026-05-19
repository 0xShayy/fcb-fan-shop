import api from './api'

export const getAllProducts = async (params = {}) => {
  const { data } = await api.get('/products', { params })
  return data.products
}

export const getProductById = async (id) => {
  const { data } = await api.get(`/products/${id}`)
  return data.product
}

export const getProductsByCategory = async (categoryId, page = 1, limit = 12) => {
  const response = await api.get('/products', { 
    params: { categoryId, page, limit } 
  })
  
  return {
    products: response.data.products,
    totalCount: Number(response.headers['x-total-count'] || response.data.products.length)
  }
}
export const createProduct = async (productData) => {
  const { data } = await api.post('/products', productData)
  return data.product
}

export const updateProduct = async (id, productData) => {
  const { data } = await api.put(`/products/${id}`, productData)
  return data.product
}

export const deleteProduct = async (id) => {
  const { data } = await api.delete(`/products/${id}`)
  return data
}