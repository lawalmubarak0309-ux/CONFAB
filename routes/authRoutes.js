import express from "express";
import { rateLimit } from "express-rate-limit";

import {
    registerUser,
    loginUser,
    logoutUser,
    changePassword
} from "../controllers/authController.js";

import {
    registerValidator,
    loginValidator,
    changePasswordValidator
} from "../validators/authValidator.js";

import validateMiddleware from "../middleware/validateMiddleware.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === "test",
    message: {
        success: false,
        message: "Too many authentication attempts. Please try again later."
    }
});

router.post(
    "/register",
    authLimiter,
    registerValidator,
    validateMiddleware,
    registerUser
);

router.post(
    "/login",
    authLimiter,
    loginValidator,
    validateMiddleware,
    loginUser
);

router.post(
    "/logout",
    authMiddleware,
    logoutUser
);

router.patch(
    "/change-password",
    authMiddleware,
    changePasswordValidator,
    validateMiddleware,
    changePassword
);

export default router;