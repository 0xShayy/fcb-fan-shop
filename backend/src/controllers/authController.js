import {register as registerService} from '../services/authService.js'
import {login as loginService} from '../services/authService.js'
import {me as meService} from '../services/authService.js'
import { badRequest } from '../utilities/httpError.js';
import { asyncHandler } from '../utilities/asyncHandler.js';

const register = asyncHandler(async (request, response) =>
{
    const {email, password, name} = request.body;

    if (!email||!password||!name)
    {
        throw badRequest('All fields required!');
    }
        const id = await registerService({email, password, name});

        response.status(201).json({userId : id});
});

const login = asyncHandler(async (request, response) =>
{
    const {email, password} = request.body;

    if (!email||!password)
    {
        throw badRequest('All fields required!');
    }
        const tokenResult = await loginService({email, password});
        response.status(200).json({token: tokenResult.token, user: tokenResult.user});
});

const me = asyncHandler(async function me(request, response) {
    const userId = request.userId;
    
        const userInfo = await meService(userId);
        response.status(200).json({id: userInfo.id, email: userInfo.email, name: userInfo.name, createdAt: userInfo.createdAt});
});

export {register, login, me}