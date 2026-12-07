import { param } from "express-validator";

export const blockUserValidator = [
    param("userId")
        .exists()
        .withMessage("User ID is required")
        .bail()
        .isUUID()
        .withMessage("Invalid user ID")
];

export const unblockUserValidator = [
    param("userId")
        .exists()
        .withMessage("User ID is required")
        .bail()
        .isUUID()
        .withMessage("Invalid user ID")
];

export const checkUserBlockedValidator = [
    param("userId")
        .exists()
        .withMessage("User ID is required")
        .bail()
        .isUUID()
        .withMessage("Invalid user ID")
];