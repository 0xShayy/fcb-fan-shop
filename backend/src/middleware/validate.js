import { validationResult } from 'express-validator';
import { badRequest } from '../utilities/httpError.js';

export const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const message = errors.array()
            .map(err => `${err.path}: ${err.msg}`)
            .join('; ');
        
        return next(badRequest(message));
    }
    next();
};
