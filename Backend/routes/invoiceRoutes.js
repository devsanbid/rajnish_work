const express = require('express');
const router = express.Router();

// Import controllers
const {
  getAllInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  getInvoiceStats,
  processPayment,
  getPaymentHistory
} = require('../controllers/invoiceController');

// Import middleware
const { protect } = require('../middlewares/authMiddleware');

// Invoice management routes
router.get('/', getAllInvoices);
router.get('/stats', getInvoiceStats);
router.get('/payment-history', getPaymentHistory);
router.get('/:id', getInvoice);
router.post('/', createInvoice);
router.post('/:id/payment', processPayment);
router.put('/:id', updateInvoice);
router.delete('/:id', deleteInvoice);

module.exports = router;
