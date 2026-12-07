import {
    registerUserService,
    loginUserService,
    logoutUserService,
    changePasswordService
} from "../services/authService.js";

export const registerUser = async (req, res, next) => {
    try {
        const sessionData = {
            userAgent: req.get("user-agent"),
            ipAddress: req.ip
        };

        const user = await registerUserService(
            req.body,
            sessionData
        );

        return res.status(201).json({
            success: true,
            message: "Account created successfully",
            data: user
        });
    } catch (error) {
        next(error);
    }
};

export const loginUser = async (req, res, next) => {
    try {
        const sessionData = {
            userAgent: req.get("user-agent"),
            ipAddress: req.ip
        };

        const result = await loginUserService(
            req.body,
            sessionData
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const logoutUser = async (req, res, next) => {
    try {
        const result = await logoutUserService(
            req.user.id,
            req.user.sessionId
        );

        return res.status(200).json({
            success: true,
            message: "Logout successful",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const changePassword = async (req, res, next) => {
    try {
        const result = await changePasswordService(
            req.user.id,
            req.body.currentPassword,
            req.body.newPassword
        );

        return res.status(200).json({
            success: true,
            message: "Password changed successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};