import express from "express";

import {
    sendMessage,
    getMessages,
    markMessageAsRead
} from "../controllers/messageController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";

import {
    sendMessageValidator,
    getMessagesValidator,
    markMessageReadValidator
} from "../validators/messageValidator.js";

const router = express.Router();

router.use(authMiddleware);

router.post(
    "/:conversationId",
    sendMessageValidator,
    validateMiddleware,
    sendMessage
);

router.get(
    "/:conversationId",
    getMessagesValidator,
    validateMiddleware,
    getMessages
);

router.patch(
    "/:messageId/read",
    markMessageReadValidator,
    validateMiddleware,
    markMessageAsRead
);

export default router;