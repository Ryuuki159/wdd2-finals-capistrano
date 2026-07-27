import { body } from 'express-validator';

const PASSWORD_RULES = {
  minLength: 8,
  minUppercase: 1,
  minLowercase: 1,
  minDigit: 1,
};

export const registerValidation = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail()
    .trim(),
  body('password')
    .isLength({ min: PASSWORD_RULES.minLength })
    .withMessage(`Password must be at least ${PASSWORD_RULES.minLength} characters`)
    .matches(/[A-Z]/)
    .withMessage(`Password must contain at least ${PASSWORD_RULES.minUppercase} uppercase letter`)
    .matches(/[a-z]/)
    .withMessage(`Password must contain at least ${PASSWORD_RULES.minLowercase} lowercase letter`)
    .matches(/\d/)
    .withMessage(`Password must contain at least ${PASSWORD_RULES.minDigit} digit`),
  body('confirm_password')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
];

export const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail()
    .trim(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

export const updateProfileValidation = [
  body('display_name')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Display name must be at most 50 characters'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio must be at most 500 characters'),
];

export const changePasswordValidation = [
  body('current_password')
    .notEmpty()
    .withMessage('Current password is required'),
  body('new_password')
    .isLength({ min: PASSWORD_RULES.minLength })
    .withMessage(`Password must be at least ${PASSWORD_RULES.minLength} characters`)
    .matches(/[A-Z]/)
    .withMessage(`Password must contain at least ${PASSWORD_RULES.minUppercase} uppercase letter`)
    .matches(/[a-z]/)
    .withMessage(`Password must contain at least ${PASSWORD_RULES.minLowercase} lowercase letter`)
    .matches(/\d/)
    .withMessage(`Password must contain at least ${PASSWORD_RULES.minDigit} digit`),
  body('confirm_new_password')
    .custom((value, { req }) => {
      if (value !== req.body.new_password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
];
