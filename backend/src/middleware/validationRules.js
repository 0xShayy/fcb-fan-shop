import { body } from 'express-validator';
import zxcvbn from 'zxcvbn';

export const registerValidation = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/[A-Z]/).withMessage('Password must contain at least one upper-case letter')
    .matches(/[!@#$%^&*(),.?":{}|<>]/).withMessage('Password must contain at least one special sign')
    .matches(/[0-9]/).withMessage('Password must contain at least one number')
    .custom((value) => {
        const result = zxcvbn(value);
        if (result.score < 2) {
            throw new Error(result.feedback.warning || 'Пароль слишком простой');
        }
        return true;
    }),
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters')
        .matches(/^[a-zA-Zа-яА-ЯёЁ\s'-]+$/).withMessage('Name contains invalid characters'),
    body('surname')
    .trim()
    .notEmpty().withMessage('Surname is required')
    .isLength({min:2, max:50}).withMessage('Surname must be beetween 2 and 50 characters')
     .matches(/^[a-zA-Zа-яА-ЯёЁ\s'-]+$/).withMessage('Surname contains invalid characters'),
    body('dateOfBirth')
        .trim()
        .notEmpty().withMessage('Date of birth is required')
        .isISO8601().withMessage('Date of birth must be a valid date')
        .custom(value => {
            const birthDate = new Date(value);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            if (age < 18) {
                throw new Error('You must be at least 18 years old');
            }
            else if (age>151)
            {
                throw new Error('Invalid age');
            }
            return true;
        })

];

export const loginValidation = [
    body('email')
        .trim()
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Invalid email format')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Password is required')
];

export const updateProfileValidation = [
    body('name')
        .optional({ values: 'null' })
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters')
        .matches(/^[a-zA-Zа-яА-ЯёЁ\s'-]+$/).withMessage('Name contains invalid characters'),
    body('surname')
        .optional({ values: 'null' })
        .trim()
        .notEmpty().withMessage('Surname is required')
        .isLength({ min: 2, max: 50 }).withMessage('Surname must be between 2 and 50 characters')
        .matches(/^[a-zA-Zа-яА-ЯёЁ\s'-]+$/).withMessage('Surname contains invalid characters'),
    body('dateOfBirth')
        .optional({ values: 'null' })
        .trim()
        .notEmpty().withMessage('Date of birth is required')
        .isISO8601().withMessage('Date of birth must be a valid date')
        .custom(value => {
            const birthDate = new Date(value);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            if (age < 18) {
                throw new Error('You must be at least 18 years old');
            } else if (age > 151)
            {
                throw new Error('Invalid age')
            }
            return true;
        })
];

export const requestEmailChangeValidation = [
    body('newEmail')
        .trim()
        .notEmpty().withMessage('newEmail:Email обязателен для заполнения')
        .isEmail().withMessage('newEmail:Некорректный формат Email')
        .normalizeEmail()
];

export const verifyEmailChangeValidation = [
    body('newEmail')
        .trim()
        .notEmpty().withMessage('newEmail:Email обязателен')
        .isEmail().withMessage('newEmail:Некорректный формат Email')
        .normalizeEmail(),
    body('code')
        .trim()
        .notEmpty().withMessage('code:Код подтверждения обязателен')
        .isLength({ min: 4, max: 4 }).withMessage('code:Код должен состоять из 4 цифр')
];

export const verifyPasswordChangeValidation = [
    body('currentPassword')
        .notEmpty().withMessage('currentPassword:Введите текущий пароль'),
    body('newPassword')
        .notEmpty().withMessage('newPassword:Новый пароль обязателен')
        .isLength({ min: 8 }).withMessage('newPassword:Пароль должен быть не менее 8 символов')
        .matches(/[A-Z]/).withMessage('newPassword:Пароль должен содержать минимум одну заглавную букву')
        .matches(/[!@#$%^&*(),.?":{}|<>]/).withMessage('newPassword:Пароль должен содержать минимум один спецсимвол')
        .matches(/[0-9]/).withMessage('newPassword:Пароль должен содержать минимум одну цифру')
        .custom((value) => {
            const result = zxcvbn(value);
            if (result.score < 2) {
                throw new Error('newPassword:' + (result.feedback.warning || 'Пароль слишком простой'));
            }
            return true;
        }),
    body('code')
        .trim()
        .notEmpty().withMessage('code:Код подтверждения обязателен')
];