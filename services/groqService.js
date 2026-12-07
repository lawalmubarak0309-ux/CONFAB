import getGroqClient from "../config/groq.js";

import {
    Conversation,
    Message
} from "../models/index.js";

import ApiError from "../utils/ApiError.js";

export const sendAIMessageService = async (
    userId,
    content,
    conversationId
) => {
    if (!content || !content.trim()) {
        throw new ApiError(400, "Message content is required");
    }

    let conversation;

    if (conversationId) {
        conversation = await Conversation.findOne({
            where: {
                id: conversationId,
                createdBy: userId,
                conversationType: "ai"
            }
        });

        if (!conversation) {
            throw new ApiError(404, "AI conversation not found");
        }
    } else {
        conversation = await Conversation.create({
            createdBy: userId,
            recipientId: null,
            conversationType: "ai",
            title: "CONFAB AI Assistant"
        });
    }

    await Message.create({
        conversationId: conversation.id,
        senderId: userId,
        senderType: "user",
        content: content.trim(),
        isRead: true
    });

    const previousMessages = await Message.findAll({
        where: {
            conversationId: conversation.id
        },
        order: [["createdAt", "DESC"]],
        limit: 20
    });

    previousMessages.reverse();

    const chatHistory = previousMessages.map((message) => ({
        role: message.senderType === "ai" ? "assistant" : "user",
        content: message.content
    }));

    let completion;

    try {
        const groq = getGroqClient();

        completion = await groq.chat.completions.create({
            model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
            messages: [
                {
                    role: "system",
                    content: "You are CONFAB AI, a helpful and friendly assistant."
                },
                ...chatHistory
            ]
        });
    } catch (error) {
        console.error("Groq API error:", error.message);

        throw new ApiError(
            502,
            "The AI assistant is temporarily unavailable"
        );
    }

    const aiResponse = completion?.choices?.[0]?.message?.content;

    if (!aiResponse || !aiResponse.trim()) {
        throw new ApiError(
            502,
            "The AI assistant returned an invalid response"
        );
    }

    const aiMessage = await Message.create({
        conversationId: conversation.id,
        senderId: null,
        senderType: "ai",
        content: aiResponse,
        isRead: true
    });

    await conversation.update({
        updatedAt: new Date()
    });

    return {
        conversationId: conversation.id,
        userMessage: content.trim(),
        aiResponse: aiMessage.content
    };
};

export const getAIConversationHistoryService = async (
    userId,
    conversationId
) => {
    const conversation = await Conversation.findOne({
        where: {
            id: conversationId,
            createdBy: userId,
            conversationType: "ai"
        }
    });

    if (!conversation) {
        throw new ApiError(404, "AI conversation not found");
    }

    const messages = await Message.findAll({
        where: {
            conversationId: conversation.id
        },
        order: [["createdAt", "ASC"]]
    });

    return messages;
};