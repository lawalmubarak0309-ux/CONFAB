import {
    getUserProfileService,
    updateUserProfileService,
    searchUsersService,
    getPublicUserProfileService,
    checkUsernameAvailabilityService,
    checkEmailAvailabilityService
} from "../services/userService.js";

export const getMyProfile = async (req, res, next) => {
    try {
        const user = await getUserProfileService(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Profile retrieved successfully",
            data: user
        });
    } catch (error) {
        next(error);
    }
};

export const updateMyProfile = async (req, res, next) => {
    try {
        const user = await updateUserProfileService(
            req.user.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: user
        });
    } catch (error) {
        next(error);
    }
};

export const searchUsers = async (req, res, next) => {
    try {
        const users = await searchUsersService(
            req.query.search,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Users retrieved successfully",
            data: users
        });
    } catch (error) {
        next(error);
    }
};

export const getPublicUserProfile = async (req, res, next) => {
    try {
        const user = await getPublicUserProfileService(
            req.params.userId
        );

        return res.status(200).json({
            success: true,
            message: "Public profile retrieved successfully",
            data: user
        });
    } catch (error) {
        next(error);
    }
};

export const checkUsernameAvailability = async (req, res, next) => {
    try {
        const result = await checkUsernameAvailabilityService(
            req.query.username
        );

        return res.status(200).json({
            success: true,
            message: result.available
                ? "Username is available"
                : "Username is already taken",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

export const checkEmailAvailability = async (req, res, next) => {
    try {
        const result = await checkEmailAvailabilityService(
            req.query.email
        );

        return res.status(200).json({
            success: true,
            message: result.available
                ? "Email is available"
                : "Email is already registered",
            data: result
        });
    } catch (error) {
        next(error);
    }
};