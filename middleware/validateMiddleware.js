import { validationResult } from "express-validator";

const validateMiddleware = (req, res, next) => {

    // Collect validation errors
    const errors = validationResult(req);

    // Check whether any errors were found
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array()
        });
    }

    // Continue if all validation checks pass
    next();
};

export default validateMiddleware;