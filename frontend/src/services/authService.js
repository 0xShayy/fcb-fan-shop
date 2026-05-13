import api from './api'

export const login = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password })
  return data
}

export const register = async (name, surname, dateOfBirth, email, password) => {
  const { data } = await api.post('/auth/register', { name, surname, dateOfBirth, email, password })
  return data
}

export const verifyEmail = async(email, code) => {
  const {data} = await api.post('/auth/verify-email', {email, code})
  return data
}

export const getMe = async () => {
  const { data } = await api.get('/auth/me')
  return data
}

export const updateProfile = async (data) => {
  const { data: response } = await api.put('/auth/me', data)
  return response
}

export const forgotPassword = async (email) => {
  const { data } = await api.post('/auth/forgot-password', { email });
  return data;
};

export const resetPassword = async (email, code, newPassword) => {
  const { data } = await api.post('/auth/reset-password', { email, code, newPassword });
  return data;
};

export const requestEmailChange = async (newEmail) => {
  const { data } = await api.post('/auth/change-email-request', { newEmail });
  return data;
};

export const verifyEmailChange = async (newEmail, code) => {
  const { data } = await api.post('/auth/change-email-verify', { newEmail, code });
  return data; 
};

export const requestPasswordChange = async () => {
  const { data } = await api.post('/auth/change-password-request');
  return data;
};

export const verifyPasswordChange = async (currentPassword, newPassword, code) => {
  const { data } = await api.post('/auth/change-password-verify', { currentPassword, newPassword, code });
  return data;
};