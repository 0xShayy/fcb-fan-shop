const httpError = (statusCode, message) =>
{
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

const badRequest = (message) => httpError(400, message);
const unauthorized = (message) => httpError(401, message);
const notFound = (message) => httpError(404, message);
const conflict = (message) => httpError(409, message);


export {httpError, badRequest, unauthorized, notFound, conflict};