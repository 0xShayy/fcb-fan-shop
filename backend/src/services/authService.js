import bcrypt from 'bcrypt'
import prisma from '../lib/prisma.js'

async function register({email, password, name}) {
    const exists = await prisma.user.findUnique({where: {email}});
    if (exists)
    {
        throw new Error('User with this email already exists');
    }
    const passwordHash = await bcrypt.hash(password, 5);

    const user = await prisma.user.create({data: {passwordHash, email, name }});
    return user.id;
}

async function login({email, password})
{
    const user = await prisma.user.findUnique({where:{email}});
    if (!user)
    {
        throw new Error('Invalid email or password');
    }

    const isPassValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPassValid)
    {
        throw new Error('Invalid email or password');
    }

    
}

export {register, login};