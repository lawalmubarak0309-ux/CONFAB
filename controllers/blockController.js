import {
    blockUserService,
    unblockUserService,
    getBlockedUsersService,
    checkUserBlockedService
} from "../services/blockService.js";

export const blockUser = async (req, res, next) => {
    try {
        const result = await blockUserService(
            req.user.id,
            req.params.userId
        );

        return res.status(201).json({
            success: true,
            message: "User blocked successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const unblockUser = async (req, res, next) => {
    try {
        const result = await unblockUserService(
            req.user.id,
            req.params.userId
        );

        return res.status(200).json({
            success: true,
            message: "User unblocked successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const getBlockedUsers = async (req, res, next) => {
    try {
        const users = await getBlockedUsersService(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Blocked users retrieved successfully",
            data: users
        });
    } catch (error) {
        next(error);
    }
};

export const checkUserBlocked = async (req, res, next) => {
    try {
        const result = await checkUserBlockedService(
            req.user.id,
            req.params.userId
        );

        return res.status(200).json({
            success: true,
            message: "Block status retrieved successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};