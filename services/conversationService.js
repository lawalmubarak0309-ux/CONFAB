import { Op } from "sequelize";

import {
    User,
    Conversation,
    Message,
    Block
} from "../models/index.js";

import ApiError from "../utils/ApiError.js";

export const createConversationService = async (userId, conversationData) => {
    const { conversationType, recipientId, title } = conversationData;

    if (!["private", "ai"].includes(conversationType)) {
        throw new ApiError(400, "Invalid conversation type");
    }

    if (conversationType === "ai") {
        const conversation = await Conversation.create({
            createdBy: userId,
            recipientId: null,
            conversationType: "ai",
            title: title || "CONFAB AI Assistant"
        });

        return conversation;
    }

    if (!recipientId) {
        throw new ApiError(400, "Recipient ID is required");
    }

    if (recipientId === userId) {
        throw new ApiError(400, "You cannot chat with yourself");
    }

    const recipient = await User.findByPk(recipientId);

    if (!recipient) {
        throw new ApiError(404, "Recipient not found");
    }

    const existingBlock = await Block.findOne({
        where: {
            [Op.or]: [
                { blockerId: userId, blockedId: recipientId },
                { blockerId: recipientId, blockedId: userId }
            ]
        }
    });

    if (existingBlock) {
        throw new ApiError(
            403,
            "You cannot start a conversation with this user"
        );
    }

    const existingConversation = await Conversation.findOne({
        where: {
            conversationType: "private",
            [Op.or]: [
                { createdBy: userId, recipientId },
                { createdBy: recipientId, recipientId: userId }
            ]
        }
    });

    if (existingConversation) {
        return existingConversation;
    }

    return await Conversation.create({
        createdBy: userId,
        recipientId,
        conversationType: "private",
        title: null
    });
};

export const getUserConversationsService = async (userId) => {
    return await Conversation.findAll({
        where: {
            [Op.or]: [
                { createdBy: userId },
                { recipientId: userId }
            ]
        },
        include: [{
            model: Message,
            as: "messages",
            limit: 1,
            separate: true,
            order: [["createdAt", "DESC"]]
        }],
        order: [["updatedAt", "DESC"]]
    });
};

export const getConversationByIdService = async (conversationId, userId) => {
    const conversation = await Conversation.findOne({
        where: {
            id: conversationId,
            [Op.or]: [
                { createdBy: userId },
                { recipientId: userId }
            ]
        },
        include: [{
            model: Message,
            as: "messages"
        }],
        order: [[{ model: Message, as: "messages" }, "createdAt", "ASC"]]
    });

    if (!conversation) {
        throw new ApiError(404, "Conversation not found or access denied");
    }

    return conversation;
};