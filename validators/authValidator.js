import { body } from "express-validator";


// USER REGISTRATION VALIDATION
export const registerValidator = [
    body("username")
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
        .withMessage("Username can only contain letters, numbers and underscores"),

  
  
        body("email")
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
        .normalizeEmail(),

  
  
        body("password")
        .exists()
        .withMessage("Password is required")
        .bail()
        .isString()
        .withMessage("Password must be a string")
        .bail()
        .isLength({ min: 8, max: 128 })
        .withMessage("Password must be between 8 and 128 characters")
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).+$/)
        .withMessage(
            "Password must contain uppercase, lowercase, a number and a special character"
        )
];



// USER LOGIN VALIDATION
export const loginValidator = [
    body("email")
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
        .normalizeEmail(),



        body("password")
        .exists()
        .withMessage("Password is required")
        .bail()
        .isString()
        .withMessage("Password must be a string")
        .bail()
        .notEmpty()
        .withMessage("Password cannot be empty")
];

export const changePasswordValidator = [
    body("currentPassword")
        .exists()
        .withMessage("Current password is required")
        .bail()
        .isString()
        .withMessage("Current password must be a string")
        .bail()
        .notEmpty()
        .withMessage("Current password cannot be empty"),

    body("newPassword")
        .exists()
        .withMessage("New password is required")
        .bail()
        .isString()
        .withMessage("New password must be a string")
        .bail()
        .isLength({ min: 8, max: 128 })
        .withMessage("New password must be between 8 and 128 characters")
        .bail()
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).+$/)
        .withMessage(
            "New password must contain uppercase, lowercase, a number and a special character"
        )
];