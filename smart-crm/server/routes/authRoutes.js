const express = require('express');
const router = express.Router();

const {
  registerUser,
  loginUser,
  getCurrentUser,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Public authentication routes (ലോഗിൻ ഇല്ലാതെ ഉപയോഗിക്കാവുന്ന public routes)
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected profile route (സാധുവായ JWT token ഉള്ളവർക്ക് മാത്രം access ഉള്ള route)
router.get('/me', protect, getCurrentUser);

module.exports = router;
