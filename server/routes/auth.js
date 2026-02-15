const express = require('express');
const router = express.Router();
const {
    registerStart, registerVerify, registerComplete,
    login, forgotPassword, resetPassword, refreshToken,
} = require('../controllers/authController');
const {
    validate, registerStartRules, registerVerifyRules,
    registerCompleteRules, loginRules, forgotPasswordRules,
    resetPasswordRules
} = require('../middleware/validator');
const { body } = require('express-validator');

// Unified Registration Flow
router.post('/register/start', [body('email', 'A valid email is required').isEmail()], validate, registerStart);
router.post('/register/verify', [body('email', 'A valid email is required').isEmail(), body('code', 'Verification code must be 6 digits').isLength({ min: 6, max: 6 })], validate, registerVerify);
router.post('/register/complete', [body('email', 'A valid email is required').isEmail(), body('code', 'Verification code must be 6 digits').isLength({ min: 6, max: 6 }), body('firstName', 'First name is required').not().isEmpty(), body('lastName', 'Last name is required').not().isEmpty(), body('password', 'Password must be at least 6 characters').isLength({ min: 6 })], validate, registerComplete);

// Login & Mgmt
router.post('/login', loginRules(), validate, login);
router.post('/forgot-password', forgotPasswordRules(), validate, forgotPassword);
router.put('/reset-password/:resetToken', resetPasswordRules(), validate, resetPassword);
router.post('/refresh', refreshToken);

module.exports = router;
