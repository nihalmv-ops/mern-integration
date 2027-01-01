const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  getCustomerStats,
} = require('../controllers/customerController');

// Protect all customer endpoints with JWT authentication middleware
// എല്ലാ customer routes-ഉം JWT token ഉപയോഗിച്ച് സുരക്ഷിതമാക്കിയിരിക്കുന്നു
router.get('/stats', protect, getCustomerStats);

router.route('/').post(protect, createCustomer).get(protect, getCustomers);

router
  .route('/:id')
  .get(protect, getCustomerById)
  .put(protect, updateCustomer)
  .delete(protect, deleteCustomer);

module.exports = router;
