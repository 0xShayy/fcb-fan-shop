import {register as registerService, login as loginService, me as meService, updateProfile as updateProfileService} from '../services/authService.js'
import { asyncHandler } from '../utilities/asyncHandler.js';

const register = asyncHandler(async (request, response) =>
{
    const {email, password, name, surname, dateOfBirth} = request.body;
    const id = await registerService({email, password, name, surname, dateOfBirth});

    response.status(201).json({userId : id});
});

const login = asyncHandler(async (request, response) =>
{
    const {email, password} = request.body;
    const tokenResult = await loginService({email, password});
    response.status(200).json({token: tokenResult.token, user: tokenResult.user});
});

const me = asyncHandler(async function me(request, response) {
    const userId = request.userId;

        const userInfo = await meService(userId);
        response.status(200).json({id: userInfo.id, email: userInfo.email, name: userInfo.name, surname: userInfo.surname, dateOfBirth: userInfo.dateOfBirth, createdAt: userInfo.createdAt});
});

const updateProfile = asyncHandler(async function updateProfile(request, response) {
    const userId = request.userId;
    const { name, surname, dateOfBirth } = request.body;

    const updated = await updateProfileService(userId, { name, surname, dateOfBirth });
    response.status(200).json({ user: { id: updated.id, email: updated.email, name: updated.name, surname: updated.surname, dateOfBirth: updated.dateOfBirth, createdAt: updated.createdAt } });
});

export {register, login, me, updateProfile}