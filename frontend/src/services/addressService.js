import api from './api';

  export const getAll = async () =>{
    const response = await api.get('/addresses');
    return response.data;
  }

  export const create = async (addressData)=> {
    const response = await api.post('/addresses', addressData);
    return response.data;
  }

  export const update = async (id, addressData) =>{
    const response = await api.put(`/addresses/${id}`, addressData);
    return response.data;
  }

  export const deleteAdress = async (id) =>{
    await api.delete(`/addresses/${id}`);
  }

  export const setDefault = async (id)=> {
    const response = await api.patch(`/addresses/${id}/default`);
    return response.data;
  }
