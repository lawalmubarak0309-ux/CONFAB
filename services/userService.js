import { Op } from "sequelize";
import { User } from "../models/index.js";
import ApiError from "../utils/ApiError.js";

export const getUserProfileService = async (userId) => {
    const user = await User.findByPk(userId, {
        attributes: { exclude: ["password"] }
    });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    return user;
};

export const updateUserProfileService = async (userId, updateData) => {
    const user = await User.findByPk(userId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const allowedFields = [
        "username",
        "firstName",
        "lastName",
        "dateOfBirth",
        "phoneNumber",
        "bio",
        "profilePicture"
    ];

    for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
            user[field] = updateData[field];
        }
    }

    await user.save();

    return {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        dateOfBirth: user.dateOfBirth,
        phoneNumber: user.phoneNumber,
        bio: user.bio,
        profilePicture: user.profilePicture,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    };
};

export const searchUsersService = async (searchTerm, currentUserId) => {
    if (!searchTerm || !searchTerm.trim()) {
        return [];
    }

    const users = await User.findAll({
        where: {
            id: { [Op.ne]: currentUserId },
            [Op.or]: [
                {
                    username: {
                        [Op.iLike]: `%${searchTerm.trim()}%`
                    }
                },
                {
                    email: {
                        [Op.iLike]: `%${searchTerm.trim()}%`
                    }
                }
            ]
        },
        attributes: [
            "id",
            "username",
            "email",
            "profilePicture"
        ],
        limit: 20
    });

    return users;
};

export const getPublicUserProfileService = async (userId) => {
    const user = await User.findByPk(userId, {
        attributes: [
            "id",
            "username",
            "firstName",
            "lastName",
            "bio",
            "profilePicture",
            "createdAt"
        ]
    });

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    return user;
};

export const checkUsernameAvailabilityService = async (username) => {
    const existingUser = await User.findOne({
        where: { username }
    });

    return {
        username,
        available: !existingUser
    };
};

export const checkEmailAvailabilityService = async (email) => {
    const existingUser = await User.findOne({
        where: { email }
    });

    return {
        email,
        available: !existingUser
    };
};