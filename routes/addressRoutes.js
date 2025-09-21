const express = require('express');
const router = express.Router();
const {
  getAddressesByCustomerId,
  createAddress,
  updateAddress,
  deleteAddress
} = require('../controllers/addressController');
const { address } = require('../middleware/validation');

// GET /api/addresses/customer/:customerId - Get all addresses for a customer
router.get('/customer/:customerId', address.getByCustomerId, getAddressesByCustomerId);

// POST /api/addresses - Create a new address
router.post('/', address.create, createAddress);

// PUT /api/addresses/:id - Update an address
router.put('/:id', address.update, updateAddress);

// DELETE /api/addresses/:id - Delete an address
router.delete('/:id', address.delete, deleteAddress);

module.exports = router;