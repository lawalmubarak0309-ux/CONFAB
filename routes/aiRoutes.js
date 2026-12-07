import express from "express";

import {
    sendAIMessage,
    getAIConversationHistory
} from "../controllers/aiController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import validateMiddleware from "../middleware/validateMiddleware.js";

import {
    sendAIMessageValidator,
    getAIHistoryValidator
} from "../validators/aiValidator.js";

const router = express.Router();

router.use(authMiddleware);

router.post(
    "/chat",
    sendAIMessageValidator,
    validateMiddleware,
    sendAIMessage
);

router.get(
    "/history/:conversationId",
    getAIHistoryValidator,
    validateMiddleware,
    getAIConversationHistory
);

export default router;