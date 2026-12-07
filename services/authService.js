import { User, UserSession } from "../models/index.js";
import ApiError from "../utils/ApiError.js";
import generateToken from "../utils/generateToken.js";
import {
    hashPassword,
    comparePassword
} from "../utils/passwordUtils.js";

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

const createUserSession = async (userId, sessionData = {}) => {
    const session = await UserSession.create({
        userId,
        expiresAt: new Date(Date.now() + SESSION_DURATION),
        userAgent: sessionData.userAgent || null,
        ipAddress: sessionData.ipAddress || null
    });

    const token = generateToken(userId, session.id);

    return {
        session,
        token
    };
};

const getSafeUser = (user) => {
    const userData = user.toJSON();

    delete userData.password;

    return userData;
};

export const registerUserService = async (
    userData,
    sessionData = {}
) => {
    const existingUsername = await User.findOne({
        where: {
            username: userData.username
        }
    });

    if (existingUsername) {
        throw new ApiError(409, "Username is already taken");
    }

    const existingEmail = await User.findOne({
        where: {
            email: userData.email
        }
    });

    if (existingEmail) {
        throw new ApiError(409, "Email is already registered");
    }

    const hashedPassword = await hashPassword(
        userData.password
    );

    const user = await User.create({
        username: userData.username,
        email: userData.email,
        password: hashedPassword
    });

    const { token } = await createUserSession(
        user.id,
        sessionData
    );

    return {
        user: getSafeUser(user),
        token
    };
};

export const loginUserService = async (
    loginData,
    sessionData = {}
) => {
    const user = await User.findOne({
        where: {
            email: loginData.email
        }
    });

    if (!user) {
        throw new ApiError(401, "Invalid email or password");
    }

    const passwordIsValid = await comparePassword(
        loginData.password,
        user.password
    );

    if (!passwordIsValid) {
        throw new ApiError(401, "Invalid email or password");
    }

    const { token } = await createUserSession(
        user.id,
        sessionData
    );

    return {
        user: getSafeUser(user),
        token
    };
};

export const logoutUserService = async (
    userId,
    sessionId
) => {
    const session = await UserSession.findOne({
        where: {
            id: sessionId,
            userId,
            revokedAt: null
        }
    });

    if (!session) {
        throw new ApiError(
            401,
            "Session is invalid or has already been revoked"
        );
    }

    session.revokedAt = new Date();

    await session.save();

    return {
        loggedOut: true
    };
};

export const changePasswordService = async (
    userId,
    currentPassword,
    newPassword
) => {
    const user = await User.findByPk(userId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const passwordIsValid = await comparePassword(
        currentPassword,
        user.password
    );

    if (!passwordIsValid) {
        throw new ApiError(401, "Current password is incorrect");
    }

    const samePassword = await comparePassword(
        newPassword,
        user.password
    );

    if (samePassword) {
        throw new ApiError(
            400,
            "New password must be different from current password"
        );
    }

    user.password = await hashPassword(newPassword);

    await user.save();

    await UserSession.update(
        {
            revokedAt: new Date()
        },
        {
            where: {
                userId,
                revokedAt: null
            }
        }
    );

    return {
        passwordChanged: true
    };
};