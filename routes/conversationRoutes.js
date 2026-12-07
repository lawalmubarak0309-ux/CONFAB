import express from "express";

import {
    createConversation,
    getUserConversations,
    getConversationById
} from "../controllers/conversationController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";

import {
    createConversationValidator
} from "../validators/conversationValidator.js";

const router = express.Router();

router.use(authMiddleware);

router.post(
    "/",
    createConversationValidator,
    validateMiddleware,
    createConversation
);

router.get(
    "/",
    getUserConversations
);

router.get(
    "/:conversationId",
    getConversationById
);

export default router;