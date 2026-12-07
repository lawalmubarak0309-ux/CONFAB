import { body, query, param } from "express-validator";

export const updateUserValidator = [
    body("username")
        .optional()
        .isString()
        .withMessage("Username must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Username cannot be empty")
        .isLength({ min: 3, max: 30 })
        .withMessage("Username must be between 3 and 30 characters")
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage("Invalid username format"),

    body("firstName")
        .optional()
        .isString()
        .withMessage("First name must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("First name cannot be empty")
        .isLength({ max: 50 })
        .withMessage("First name cannot exceed 50 characters"),

    body("lastName")
        .optional()
        .isString()
        .withMessage("Last name must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Last name cannot be empty")
        .isLength({ max: 50 })
        .withMessage("Last name cannot exceed 50 characters"),

    body("dateOfBirth")
        .optional({ nullable: true })
        .isString()
        .withMessage("Date of birth must be a string")
        .bail()
        .matches(/^\d{4}-\d{2}-\d{2}$/)
        .withMessage("Date of birth must use YYYY-MM-DD format")
        .bail()
        .isISO8601({ strict: true })
        .withMessage("Please provide a valid date of birth")
        .bail()
        .custom(value => {
            if (new Date(value) > new Date()) {
                throw new Error("Date of birth cannot be in the future");
            }
            return true;
        }),

    body("phoneNumber")
        .optional({ nullable: true })
        .isString()
        .withMessage("Phone number must be a string")
        .bail()
        .isMobilePhone("any")
        .withMessage("Please provide a valid phone number"),

    body("bio")
        .optional({ nullable: true })
        .isString()
        .withMessage("Bio must be a string")
        .bail()
        .isLength({ max: 300 })
        .withMessage("Bio cannot exceed 300 characters"),

    body("profilePicture")
        .optional({ nullable: true })
        .isString()
        .withMessage("Profile picture must be a string")
        .bail()
        .isURL({
            protocols: ["http", "https"],
            require_protocol: true
        })
        .withMessage("Profile picture must be a valid HTTP or HTTPS URL")
];

export const searchUsersValidator = [
    query("search")
        .exists()
        .withMessage("Search term is required")
        .bail()
        .isString()
        .withMessage("Search term must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Search term cannot be empty")
        .isLength({ min: 2, max: 50 })
        .withMessage("Search term must be between 2 and 50 characters")
];

export const publicProfileValidator = [
    param("userId")
        .exists()
        .withMessage("User ID is required")
        .bail()
        .isUUID()
        .withMessage("Invalid user ID")
];

export const checkUsernameValidator = [
    query("username")
        .exists()
        .withMessage("Username is required")
        .bail()
        .isString()
        .withMessage("Username must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Username cannot be empty")
        .isLength({ min: 3, max: 30 })
        .withMessage("Username must be between 3 and 30 characters")
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage("Invalid username format")
];

export const checkEmailValidator = [
    query("email")
        .exists()
        .withMessage("Email is required")
        .bail()
        .isString()
        .withMessage("Email must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Email cannot be empty")
        .isEmail()
        .withMessage("Please provide a valid email address")
        .normalizeEmail()
];