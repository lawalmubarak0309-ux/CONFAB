import express from "express";

import {
    getMyProfile,
    updateMyProfile,
    searchUsers,
    getPublicUserProfile,
    checkUsernameAvailability,
    checkEmailAvailability
} from "../controllers/userController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";

import {
    updateUserValidator,
    searchUsersValidator,
    publicProfileValidator,
    checkUsernameValidator,
    checkEmailValidator
} from "../validators/userValidator.js";

const router = express.Router();

router.use(authMiddleware);

router.get(
    "/me",
    getMyProfile
);

router.patch(
    "/me",
    updateUserValidator,
    validateMiddleware,
    updateMyProfile
);

router.get(
    "/search",
    searchUsersValidator,
    validateMiddleware,
    searchUsers
);

router.get(
    "/check-username",
    checkUsernameValidator,
    validateMiddleware,
    checkUsernameAvailability
);

router.get(
    "/check-email",
    checkEmailValidator,
    validateMiddleware,
    checkEmailAvailability
);

router.get(
    "/:userId",
    publicProfileValidator,
    validateMiddleware,
    getPublicUserProfile
);

export default router;