import {
    sendAIMessageService,
    getAIConversationHistoryService
} from "../services/groqService.js";


// 1. Send a message to the AI assistant
export const sendAIMessage = async (req, res, next) => {
    try {
        const response = await sendAIMessageService(
            req.user.id,
            req.body.content,
            req.body.conversationId
        );

        return res.status(200).json({
            success: true,
            message: "AI response generated successfully",
            data: response
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get AI conversation history
export const getAIConversationHistory = async (req, res, next) => {
    try {
        const history = await getAIConversationHistoryService(
            req.user.id,
            req.params.conversationId
        );

        return res.status(200).json({
            success: true,
            message: "AI conversation history retrieved successfully",
            data: history
        });

    } catch (error) {
        next(error);
    }
};