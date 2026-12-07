import { body } from "express-validator";



export const createConversationValidator = [

    body("conversationType")
        .exists()
        .withMessage("Conversation type is required")
        .bail()
        .isString()
        .withMessage("Conversation type must be a string")
        .bail()
        .isIn(["private", "ai"])
        .withMessage("Conversation type must be private or ai"),


        body("recipientId")
        .if((value, { req }) => req.body.conversationType === "private")
        .exists()
        .withMessage("Recipient ID is required for private conversations")
        .bail()
        .isUUID()
        .withMessage("Recipient ID must be a valid UUID"),


        body("recipientId")
        .if((value, { req }) => req.body.conversationType === "ai")
        .custom(value => {
            if (value !== undefined && value !== null) {
                throw new Error("AI conversations must not have a recipient ID");
            }
            return true;
        }),


        body("title")
        .optional()
        .isString()
        .withMessage("Conversation title must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Conversation title cannot be empty")
        .isLength({ max: 100 })
        .withMessage("Conversation title cannot exceed 100 characters")
];