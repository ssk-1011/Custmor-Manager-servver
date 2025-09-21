const customerModel = require('../models/customerModel');

// Get all customers
const getCustomers = (req, res) => {
  const { search, city, state, sortBy, sortOrder, page, limit } = req.query;
  
  const params = {
    search: search || '',
    city: city || '',
    state: state || '',
    sortBy: sortBy || 'last_name',
    sortOrder: sortOrder || 'ASC',
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10
  };

  customerModel.getAllCustomers(params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({
      message: 'Success',
      data: rows
    });
  });
};

// Get customer by ID
const getCustomer = (req, res) => {
  const id = req.params.id;
  
  customerModel.getCustomerById(id, (err, customer) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    if (!customer) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    
    res.json({
      message: 'Success',
      data: customer
    });
  });
};

// Create a new customer
const createCustomer = (req, res) => {
  const { first_name, last_name, phone_number } = req.body;
  
  // Basic validation
  if (!first_name || !last_name || !phone_number) {
    res.status(400).json({ error: 'First name, last name, and phone number are required' });
    return;
  }
  
  customerModel.createCustomer({ first_name, last_name, phone_number }, (err, customer) => {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        res.status(400).json({ error: 'Phone number already exists' });
      } else {
        res.status(500).json({ error: err.message });
      }
      return;
    }
    
    res.status(201).json({
      message: 'Customer created successfully',
      data: customer
    });
  });
};

// Update a customer
const updateCustomer = (req, res) => {
  const id = req.params.id;
  const { first_name, last_name, phone_number } = req.body;
  
  // Basic validation
  if (!first_name || !last_name || !phone_number) {
    res.status(400).json({ error: 'First name, last name, and phone number are required' });
    return;
  }
  
  customerModel.updateCustomer(id, { first_name, last_name, phone_number }, (err, customer) => {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        res.status(400).json({ error: 'Phone number already exists' });
      } else {
        res.status(500).json({ error: err.message });
      }
      return;
    }
    
    res.json({
      message: 'Customer updated successfully',
      data: customer
    });
  });
};

// Delete a customer
const deleteCustomer = (req, res) => {
  const id = req.params.id;
  
  customerModel.deleteCustomer(id, (err) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    res.json({ message: 'Customer deleted successfully' });
  });
};

module.exports = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer
};