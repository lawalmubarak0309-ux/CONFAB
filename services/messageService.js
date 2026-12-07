import { Op } from "sequelize";

import {
    Conversation,
    Message,
    Block
} from "../models/index.js";

import ApiError from "../utils/ApiError.js";

const checkConversationAccess = async (conversationId, userId) => {
    const conversation = await Conversation.findOne({
        where: {
            id: conversationId,
            conversationType: "private",
            [Op.or]: [
                { createdBy: userId },
                { recipientId: userId }
            ]
        }
    });

    return conversation;
};

const checkBlockStatus = async (userId, otherUserId) => {
    const existingBlock = await Block.findOne({
        where: {
            [Op.or]: [
                {
                    blockerId: userId,
                    blockedId: otherUserId
                },
                {
                    blockerId: otherUserId,
                    blockedId: userId
                }
            ]
        }
    });

    return Boolean(existingBlock);
};

export const sendMessageService = async (
    userId,
    conversationId,
    content
) => {
    if (typeof content !== "string" || !content.trim()) {
        throw new ApiError(400, "Message content is required");
    }

    const conversation = await checkConversationAccess(
        conversationId,
        userId
    );

    if (!conversation) {
        throw new ApiError(
            404,
            "Private conversation not found or access denied"
        );
    }

    const otherUserId =
        conversation.createdBy === userId
            ? conversation.recipientId
            : conversation.createdBy;

    const isBlocked = await checkBlockStatus(
        userId,
        otherUserId
    );

    if (isBlocked) {
        throw new ApiError(
            403,
            "You cannot send messages in this conversation because a block exists"
        );
    }

    const message = await Message.create({
        conversationId,
        senderId: userId,
        senderType: "user",
        content,
        isRead: false
    });

    await conversation.update({
        updatedAt: new Date()
    });

    return message;
};

export const getMessagesService = async (userId, conversationId) => {
    const conversation = await checkConversationAccess(
        conversationId,
        userId
    );

    if (!conversation) {
        throw new ApiError(
            404,
            "Private conversation not found or access denied"
        );
    }

    return await Message.findAll({
        where: { conversationId },
        order: [["createdAt", "ASC"]]
    });
};

export const markMessageAsReadService = async (userId, messageId) => {
    const message = await Message.findByPk(messageId, {
        include: [
            {
                model: Conversation,
                as: "conversation"
            }
        ]
    });

    if (!message) {
        throw new ApiError(404, "Message not found");
    }

    const conversation = message.conversation;

    if (
        !conversation ||
        conversation.conversationType !== "private"
    ) {
        throw new ApiError(404, "Private conversation not found");
    }

    if (
        conversation.createdBy !== userId &&
        conversation.recipientId !== userId
    ) {
        throw new ApiError(403, "You cannot access this message");
    }

    if (message.senderId === userId) {
        throw new ApiError(
            403,
            "You cannot mark your own message as read"
        );
    }
    console.log(message.isRead)

    message.isRead = true;

    await message.save();

    return message;
};