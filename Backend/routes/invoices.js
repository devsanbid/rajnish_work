const express = require('express');
const router = express.Router();
const {
  getAllInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  markAsPaid
} = require('../controllers/invoiceController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, getAllInvoices);
router.get('/:id', authenticateToken, getInvoice);
router.post('/', authenticateToken, createInvoice);
router.put('/:id', authenticateToken, updateInvoice);
router.delete('/:id', authenticateToken, deleteInvoice);
router.patch('/:id/pay', authenticateToken, markAsPaid);

module.exports = router;