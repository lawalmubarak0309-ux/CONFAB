import { body, param } from "express-validator";



export const sendAIMessageValidator = [

    body("content")
        .exists()
        .withMessage("AI message is required")
        .bail()
        .isString()
        .withMessage("AI message must be a string")
        .bail()
        .custom(value => value.trim().length > 0)
        .withMessage("AI message cannot be empty")
        .isLength({ max: 10000 })
        .withMessage("AI message cannot exceed 10000 characters"),


        body("conversationId")
        .optional()
        .isUUID()
        .withMessage("Invalid AI conversation ID")
];


export const getAIHistoryValidator = [
    param("conversationId")
        .exists()
        .withMessage("Conversation ID is required")
        .bail()
        .isUUID()
        .withMessage("Invalid AI conversation ID")
];