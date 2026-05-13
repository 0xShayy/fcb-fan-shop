import jwt from 'jsonwebtoken'
import 'dotenv/config'
import { unauthorized } from '../utilities/httpError.js'

function auth(request, response, next) {
    if (!request.headers.authorization || !request.headers.authorization.startsWith('Bearer ')) {
        return next(unauthorized('No token provided'));
    }

    const token = request.headers.authorization?.split(' ')[1];
    if (!token) {
        return next(unauthorized('No token provided'));
    }

    try {
        const verif = jwt.verify(token, process.env.JWT_SECRET);
        request.userId = verif.userId;
        request.userRole = verif.role;
        next();
    }
    catch (e) {
        if (e.name === 'TokenExpiredError') {
            return next(unauthorized('Token expired'));
        }

        return next(unauthorized('Invalid token'));
    }
}

export { auth };