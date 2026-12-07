class ApiError extends Error {
    constructor(statusCode, message, errors = null) {
        super(message);

        this.statusCode = statusCode;
        this.name = "ApiError";
        this.errors = errors;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

export default ApiError;