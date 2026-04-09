import bcrypt from 'bcrypt'
import prisma from '../lib/prisma.js'
import jwt from 'jsonwebtoken'
import 'dotenv/config'
import { badRequest, unauthorized, notFound, conflict } from '../utilities/httpError.js';

async function register({email, password, name, surname, dateOfBirth}) {
    const exists = await prisma.user.findUnique({where: {email}});
    if (exists)
    {
        throw conflict('User with this email already exists');
    }
    const passwordHash = await bcrypt.hash(password, 12);

    const dateOfBirthParsed = dateOfBirth ? new Date(dateOfBirth + "T00:00:00.000Z") : null;
    const user = await prisma.user.create({data: {passwordHash, email, name, surname, dateOfBirth: dateOfBirthParsed}});
    return user.id;
}

async function login({email, password})
{
    const user = await prisma.user.findUnique({where:{email}});
    if (!user)
    {
        throw unauthorized('Invalid email or password');
    }

    const isPassValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPassValid)
    {
        throw unauthorized('Invalid email or password');
    }

    const token = jwt.sign({userId:user.id, userEmail:user.email}, process.env.JWT_SECRET, {expiresIn: '1d'});

    return {token, user: {id: user.id, email: user.email, name: user.name, surname: user.surname, dateOfBirth: user.dateOfBirth, createdAt: user.createdAt}};
}

async function me(id) {
    const user = await prisma.user.findUnique({where:{id}});
    if (!user)
    {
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

export {register, login, me, updateProfile};