import bcrypt from 'bcrypt'
import prisma from '../lib/prisma.js'
import jwt from 'jsonwebtoken'
import 'dotenv/config'
import { badRequest, unauthorized, notFound, conflict } from '../utilities/httpError.js';
import crypto from 'crypto'
import { transporter } from '../lib/mail.js';
import nodemailer from 'nodemailer'

async function register({ email, password, name, surname, dateOfBirth }) {
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
        throw conflict('User with this email already exists');
    }
    const passwordHash = await bcrypt.hash(password, 12);

    const dateOfBirthParsed = dateOfBirth ? new Date(dateOfBirth + "T00:00:00.000Z") : null;
    
    const code = crypto.randomInt(1000, 9999).toString();

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.$transaction([
        prisma.user.create({
            data: { passwordHash, email, name, surname, dateOfBirth: dateOfBirthParsed, isVerified: false }
        }),
        prisma.verificationCode.upsert({
            where: { email },
            update: { code, expiresAt }, 
            create: { email, code, expiresAt }
        })
    ]);
    try {
        await transporter.sendMail({
            from: `"Barca Store" <${process.env.SMTP_USER}>`,
            to: email,
            subject: 'Код подтверждения регистрации',
            text: `Ваш код для подтверждения: ${code}`,
            html: `<b>Ваш код для подтверждения: ${code}</b>`,
        });
    } catch (mailError) {
        console.error('Ошибка отправки Email:', mailError);

    }

    return { message: 'Verification code sent to email' };
}

async function verifyEmail({ email, code }) {
    const record = await prisma.verificationCode.findUnique({ where: { email } });

    if (!record || record.code !== code) {
        throw badRequest('Неверный код подтверждения');
    }

    const currentTime = Date.now();
    const expirationTime = new Date(record.expiresAt).getTime();

    if (currentTime > expirationTime) {
        await prisma.verificationCode.delete({ where: { email } }).catch(() => { });
        throw badRequest('Срок действия кода истек');
    }

    const [user] = await prisma.$transaction([
        prisma.user.update({
            where: { email },
            data: { isVerified: true }
        }),
        prisma.verificationCode.delete({ where: { email } })
    ]);

    return user;
}

async function login({ email, password }) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        throw unauthorized('Invalid email or password');
    }

    if (!user.isVerified) {
        throw unauthorized('Пожалуйста, подтвердите ваш Email перед входом');
    }

    const isPassValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPassValid) {
        throw unauthorized('Invalid email or password');
    }

    const token = jwt.sign({ userId: user.id, userEmail: user.email, role:user.role}, process.env.JWT_SECRET, { expiresIn: '1d' });

    return { token, user: { id: user.id, email: user.email, name: user.name, surname: user.surname, dateOfBirth: user.dateOfBirth, createdAt: user.createdAt, role:user.role } };
}

async function me(id) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
        throw notFound('User not found');
    }

    return user;
}

async function updateProfile(id, data) {
    return prisma.user.update({
        where: { id },
        data: {
            name: data.name,
            surname: data.surname,
            dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth + 'T00:00:00.000Z') : null,
        },
    })
}

async function forgotPassword({ email }) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        throw notFound('Пользователь с таким email не найден');
    }

    const code = crypto.randomInt(1000, 9999).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.verificationCode.upsert({
        where: { email },
        update: { code, expiresAt },
        create: { email, code, expiresAt }
    });

    await transporter.sendMail({
        from: `"My App" <${process.env.SMTP_USER}>`,
        to: email,
        subject: 'Сброс пароля',
        text: `Код для сброса пароля: ${code}`,
        html: `<b>Код для сброса пароля: ${code}</b>`,
    });

    return { message: 'Код успешного отправлен на почту' };
}

async function resetPassword({ email, code, newPassword }) {
    const record = await prisma.verificationCode.findUnique({ where: { email } });
    
    if (!record || record.code !== code.trim()) {
        throw badRequest('Неверный код подтверждения');
    }

    if (new Date() > record.expiresAt) {
        await prisma.verificationCode.delete({ where: { email } }).catch(() => {});
        throw badRequest('Срок действия кода истек');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.$transaction([
        prisma.user.update({
            where: { email },
            data: { passwordHash }
        }),
        prisma.verificationCode.delete({ where: { email } })
    ]);

    return { message: 'Пароль успешно изменен' };
}

async function requestEmailChange(userId, { newEmail }) {
    const exists = await prisma.user.findUnique({ where: { email: newEmail } });
    if (exists) {
        throw conflict('email:Пользователь с таким Email уже зарегистрирован');
    }

    const code = crypto.randomInt(1000, 9999).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); 

    await prisma.verificationCode.upsert({
        where: { email: newEmail },
        update: { code, expiresAt },
        create: { email: newEmail, code, expiresAt }
    });

    try {
        await transporter.sendMail({
            from: `"Barca Store" <${process.env.SMTP_USER}>`,
            to: newEmail,
            subject: 'Подтверждение смены Email',
            text: `Ваш код для привязки новой почты: ${code}`,
            html: `<b>Ваш код для привязки новой почты: ${code}</b>`,
        });
    } catch (mailError) {
        console.error('Ошибка отправки Email:', mailError);
    }

    return { message: 'Verification code sent to new email' };
}

async function verifyEmailChange(userId, { newEmail, code }) {
    const record = await prisma.verificationCode.findUnique({ where: { email: newEmail } });

    if (!record || record.code !== code.trim()) {
        throw badRequest('code:Неверный код подтверждения');
    }

    if (Date.now() > new Date(record.expiresAt).getTime()) {
        await prisma.verificationCode.delete({ where: { email: newEmail } }).catch(() => {});
        throw badRequest('code:Срок действия кода истек');
    }

    const [updatedUser] = await prisma.$transaction([
        prisma.user.update({
            where: { id: userId },
            data: { email: newEmail }
        }),
        prisma.verificationCode.delete({ where: { email: newEmail } })
    ]);

    return { 
        id: updatedUser.id, 
        email: updatedUser.email, 
        name: updatedUser.name, 
        surname: updatedUser.surname, 
        dateOfBirth: updatedUser.dateOfBirth, 
        createdAt: updatedUser.createdAt 
    };
}

async function requestPasswordChange(userId) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        throw notFound('_global:Пользователь не найден');
    }

    const code = crypto.randomInt(1000, 9999).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.verificationCode.upsert({
        where: { email: user.email },
        update: { code, expiresAt },
        create: { email: user.email, code, expiresAt }
    });

    try {
        await transporter.sendMail({
            from: `"Barca Store" <${process.env.SMTP_USER}>`,
            to: user.email,
            subject: 'Безопасность: Смена пароля',
            text: `Ваш код подтверждения для смены пароля: ${code}`,
            html: `<b>Ваш код подтверждения для смены пароля: ${code}</b>`,
        });
    } catch (mailError) {
        console.error('Ошибка отправки Email:', mailError);
    }

    return { message: 'Verification code sent to your current email' };
}

async function verifyPasswordChange(userId, { currentPassword, newPassword, code }) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        throw notFound('_global:Пользователь не найден');
    }

    const isPassValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isPassValid) {
        throw badRequest('currentPassword:Текущий пароль введен неверно');
    }

    const record = await prisma.verificationCode.findUnique({ where: { email: user.email } });
    if (!record || record.code !== code.trim()) {
        throw badRequest('code:Неверный код подтверждения');
    }

    if (Date.now() > new Date(record.expiresAt).getTime()) {
        await prisma.verificationCode.delete({ where: { email: user.email } }).catch(() => {});
        throw badRequest('code:Срок действия кода истек');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.$transaction([
        prisma.user.update({
            where: { id: userId },
            data: { passwordHash }
        }),
        prisma.verificationCode.delete({ where: { email: user.email } })
    ]);

    return { message: 'Password successfully changed' };
}

export { register, verifyEmail, login, me, updateProfile, forgotPassword, resetPassword, requestEmailChange, verifyEmailChange, requestPasswordChange, verifyPasswordChange };