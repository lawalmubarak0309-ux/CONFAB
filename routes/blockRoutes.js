import express from "express";

import {
    blockUser,
    unblockUser,
    getBlockedUsers,
    checkUserBlocked
} from "../controllers/blockController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";

import {
    blockUserValidator,
    unblockUserValidator,
    checkUserBlockedValidator
} from "../validators/blockValidator.js";

const router = express.Router();

router.use(authMiddleware);

router.post(
    "/:userId",
    blockUserValidator,
    validateMiddleware,
    blockUser
);

router.delete(
    "/:userId",
    unblockUserValidator,
    validateMiddleware,
    unblockUser
);

router.get(
    "/",
    getBlockedUsers
);

router.get(
    "/:userId/status",
    checkUserBlockedValidator,
    validateMiddleware,
    checkUserBlocked
);

export default router;