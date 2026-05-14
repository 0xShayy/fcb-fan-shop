import api from './api'

export const getAllTags = async () => {
  const { data } = await api.get('/tags')
  return data.tags
}

export const createTag = async (tagData) => {
  const { data } = await api.post('/tags', tagData)
  return data.tag
}

export const deleteTag = async (id) => {
  const { data } = await api.delete(`/tags/${id}`)
  return data
}