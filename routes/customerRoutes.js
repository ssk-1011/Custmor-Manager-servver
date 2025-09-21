const express = require('express');
const router = express.Router();
const {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer
} = require('../controllers/customerController');
const { customer } = require('../middleware/validation');

// GET /api/customers - Get all customers
router.get('/', customer.list, getCustomers);

// GET /api/customers/:id - Get customer by ID
router.get('/:id', customer.getById, getCustomer);

// POST /api/customers - Create a new customer
router.post('/', customer.create, createCustomer);

// PUT /api/customers/:id - Update a customer
router.put('/:id', customer.update, updateCustomer);

// DELETE /api/customers/:id - Delete a customer
router.delete('/:id', customer.delete, deleteCustomer);

module.exports = router;