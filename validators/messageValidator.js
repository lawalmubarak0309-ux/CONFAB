import { body, param } from "express-validator";


export const sendMessageValidator = [
    param("conversationId")
        .exists()
        .withMessage("Conversation ID is required")
        .bail()
        .isUUID()
        .withMessage("Invalid conversation ID"),


        body("content")
        .exists()
        .withMessage("Message content is required")
        .bail()
        .isString()
        .withMessage("Message content must be a string")
        .bail()
        .custom(value => value.trim().length > 0)
        .withMessage("Message cannot be empty")
        .isLength({ max: 5000 })
        .withMessage("Message cannot exceed 5000 characters")
];



export const getMessagesValidator = [
    param("conversationId")
        .exists()
        .withMessage("Conversation ID is required")
        .bail()
        .isUUID()
        .withMessage("Invalid conversation ID")
];



export const markMessageReadValidator = [
    param("messageId")
        .exists()
        .withMessage("Message ID is required")
        .bail()
        .isUUID()
        .withMessage("Invalid message ID")
];