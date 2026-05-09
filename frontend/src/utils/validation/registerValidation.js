import * as yup from 'yup';
import zxcvbn from 'zxcvbn';

const nameRegex = /^[A-Za-zА-Яа-я\s-]+$/;

export const registerSchema = yup.object().shape({
  name: yup.string()
    .required('Имя обязательно')
    .min(2, 'Имя должно быть не менее 2 символов')
    .matches(nameRegex, 'Имя может содержать только буквы, дефис или пробел'),
    
  surname: yup.string()
    .required('Фамилия обязательна')
    .min(2, 'Фамилия должна быть не менее 2 символов')
    .matches(nameRegex, 'Фамилия может содержать только буквы, дефис или пробел'),

  email: yup.string()
    .required('Email обязателен')
    .email('Некорректный формат Email'),

  dateOfBirth: yup.date()
    .required('Дата рождения обязательна')
    .max(new Date(), 'Дата не может превышать текущий день')
    .test('is-adult', 'Вам должно быть 18 лет', function(value) {
        if (!value) return false;
        const today = new Date();
        const birthDate = new Date(value);
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age >= 18;
    }),

  password: yup.string()
    .required('Пароль обязателен')
    .min(8, 'Минимум 8 символов')
    .test('password-strength', 'Пароль слишком простой', (value) => {
      if (!value) return false;
      const result = zxcvbn(value);
      return result.score >= 2; 
    }),

  secondPassword: yup.string()
    .required('Подтвердите пароль')
    .oneOf([yup.ref('password'), null], 'Пароли не совпадают')
});