import api from './api'

export const getAllCategories = async () => {
  const { data } = await api.get('/categories')
  return data.categories
}

export const getCategoryById = async (id) => {
  const { data } = await api.get(`/products/${id}`)
  return data.category
}

export const getProductsByCategory = async (categoryId) => {
  const { data } = await api.get('/products', { params: { categoryId } })
  return data.products
}

export const createCategory = async (categoryData) => {
  const { data } = await api.post('/categories', categoryData)
  return data.category
}

export const deleteCategory = async (id) => {
  const { data } = await api.delete(`/categories/${id}`)
  return data
}

export const updateCategory = async (id, categoryData) => {
  const { data } = await api.put(`/categories/${id}`, categoryData)
  return data.product
}