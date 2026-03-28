import bcrypt from 'bcrypt'
import prisma from '../lib/prisma.js'
import jwt from 'jsonwebtoken'
import 'dotenv/config'
import { badRequest, unauthorized, notFound, conflict } from '../utilities/httpError.js';

async function register({email, password, name}) {
    const exists = await prisma.user.findUnique({where: {email}});
    if (exists)
    {
        throw conflict('User with this email already exists');
    }
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({data: {passwordHash, email, name }});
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

    return {token, user: {id: user.id, email: user.email, name: user.name}};
}

async function me(id) {
    const user = await prisma.user.findUnique({where:{id}});
    if (!user)
    {
        throw conflict('User not found');
    }

    return user;
}

export {register, login, me};