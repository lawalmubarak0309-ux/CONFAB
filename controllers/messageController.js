import {
    sendMessageService,
    getMessagesService,
    markMessageAsReadService
} from "../services/messageService.js";


// 1. Send a message
export const sendMessage = async (req, res, next) => {
    try {
        const message = await sendMessageService(
            req.user.id,
            req.params.conversationId,
            req.body.content
        );

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: message
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get messages in a conversation
export const getMessages = async (req, res, next) => {
    try {
        const messages = await getMessagesService(
            req.user.id,
            req.params.conversationId
        );

        return res.status(200).json({
            success: true,
            message: "Messages retrieved successfully",
            data: messages
        });

    } catch (error) {
        next(error);
    }
};


// 3. Mark a message as read
export const markMessageAsRead = async (req, res, next) => {
    try {
        const message = await markMessageAsReadService(
            req.user.id,
            req.params.messageId
        );

        return res.status(200).json({
            success: true,
            message: "Message marked as read",
            data: message
        });

    } catch (error) {
        next(error);
    }
};