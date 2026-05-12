import * as yup from 'yup';
import zxcvbn from 'zxcvbn';

export const emailChangeSchema = yup.object().shape({
  email: yup.string()
    .required('Email обязателен')
    .email('Некорректный формат Email')
});

export const passwordChangeSchema = yup.object().shape({
  currentPassword: yup.string()
    .required('Введите текущий пароль'),
    
  newPassword: yup.string()
    .required('Пароль обязателен')
    .min(8, 'Минимум 8 символов') 
    .test('password-strength', 'Пароль слишком простой', (value) => {
      if (!value) return false;
      const result = zxcvbn(value);
      return result.score >= 2; 
    }),
});