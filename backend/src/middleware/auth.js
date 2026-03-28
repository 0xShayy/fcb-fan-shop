import jwt from 'jsonwebtoken'
import 'dotenv/config'

function auth(request, response, next) {
    try {
        if (!request.headers.authorization || !request.headers.authorization.startsWith('Bearer ')) {
            return response.status(401).json({ message: 'No token provided' });
        }

        const token = request.headers.authorization?.split(' ')[1];
        if (!token) {
            return response.status(401).json({ message: 'No token provided' });
        }

        const verif = jwt.verify(token, process.env.JWT_SECRET);
        request.userId = verif.userId;
        next();
    }
    catch (e) {
        if (e.name == 'TokenExpiredError') {
            return response.status(401).json({ message: 'Token expired' });
        }

        return response.status(401).json({ message: 'Invalid Token' });
    }

}

export { auth };