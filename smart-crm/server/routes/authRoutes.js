const express = require('express');
const router = express.Router();

const {
  registerUser,
  loginUser,
} = require('../controllers/authController');

// Authentication endpoints (/api/auth/register & /api/auth/login)
// Authentication routes ഒരുമിച്ച് ക്രമീകരിക്കുന്നു
router.post('/register', registerUser);
router.post('/login', loginUser);

module.exports = router;
