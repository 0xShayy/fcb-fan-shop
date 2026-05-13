import { unauthorized } from '../utilities/httpError.js'; 

function verifyAdmin(request, response, next) {
    if (!request.userRole || request.userRole !== 'ADMIN') {
        return next(unauthorized('Access denied. Admins only.'));
    }
    
    next(); 
}

export { verifyAdmin };