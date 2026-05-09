import {register as registerService, verifyEmail as verifyEmailService, login as loginService, me as meService, updateProfile as updateProfileService,
    forgotPassword as forgotPasswordService, resetPassword as resetPasswordService
} from '../services/authService.js'
import { asyncHandler } from '../utilities/asyncHandler.js';
import jwt from 'jsonwebtoken';

const register = asyncHandler(async (request, response) => {
    const {email, password, name, surname, dateOfBirth} = request.body;
    const result = await registerService({email, password, name, surname, dateOfBirth});

    response.status(200).json(result); 
});

const verify = asyncHandler(async (request, response) => {
    const { email, code } = request.body;
    const user = await verifyEmailService({ email, code });

    const token = jwt.sign({userId: user.id, userEmail: user.email}, process.env.JWT_SECRET, {expiresIn: '1d'});

    response.status(200).json({
        token, 
        user: { id: user.id, email: user.email, name: user.name, surname: user.surname, dateOfBirth: user.dateOfBirth, createdAt: user.createdAt }
    });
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

const forgotPassword = asyncHandler(async (request, response) => {
    const { email } = request.body;
    const result = await forgotPasswordService({ email });
    response.status(200).json(result);
});

const resetPassword = asyncHandler(async (request, response) => {
    const { email, code, newPassword } = request.body;
    const result = await resetPasswordService({ email, code, newPassword });
    response.status(200).json(result);
});

export {register, verify, login, me, updateProfile, forgotPassword, resetPassword}