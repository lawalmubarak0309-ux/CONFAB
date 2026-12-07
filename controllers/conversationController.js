import {
    createConversationService,
    getUserConversationsService,
    getConversationByIdService
} from "../services/conversationService.js";


// 1. Create a new conversation
export const createConversation = async (req, res, next) => {
    try {
        const conversation = await createConversationService(
            req.user.id,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Conversation created successfully",
            data: conversation
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get all conversations belonging to the logged-in user
export const getUserConversations = async (req, res, next) => {
    try {
        const conversations = await getUserConversationsService(
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Conversations retrieved successfully",
            data: conversations
        });

    } catch (error) {
        next(error);
    }
};


// 3. Get a particular conversation
export const getConversationById = async (req, res, next) => {
    try {
        const conversation = await getConversationByIdService(
            req.params.conversationId,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Conversation retrieved successfully",
            data: conversation
        });

    } catch (error) {
        next(error);
    }
};