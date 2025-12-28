const express = require('express');
const router = express.Router();
const { signup, login, forgotPassword , verifyResetToken , resetPassword , sendTwoFactorToken , verifyTwoFactorToken} = require('../controllers/authController');

// POST /api/signup
router.post('/signup', signup);

// POST /api/login
router.post('/login', login);

// POST /api/forgot-password
router.post('/forgot-password', forgotPassword);
router.post("/forgot-password", forgotPassword);
router.post("/verify-token", verifyResetToken);
router.post("/reset-password", resetPassword);
router.post('/send-2fa', sendTwoFactorToken);
router.post('/verify-2fa', verifyTwoFactorToken);

module.exports = router;
