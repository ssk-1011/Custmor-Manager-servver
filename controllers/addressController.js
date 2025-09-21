const addressModel = require('../models/addressModel');

// Get all addresses for a customer
const getAddressesByCustomerId = (req, res) => {
  const customerId = req.params.customerId;
  
  addressModel.getAddressesByCustomerId(customerId, (err, addresses) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    res.json({
      message: 'Success',
      data: addresses
    });
  });
};

// Create a new address
const createAddress = (req, res) => {
  const { customer_id, address_details, city, state, pin_code } = req.body;
  
  // Basic validation
  if (!customer_id || !address_details || !city || !state || !pin_code) {
    res.status(400).json({ error: 'All address fields are required' });
    return;
  }
  
  addressModel.createAddress({ customer_id, address_details, city, state, pin_code }, (err, address) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    res.status(201).json({
      message: 'Address created successfully',
      data: address
    });
  });
};

// Update an address
const updateAddress = (req, res) => {
  const id = req.params.id;
  const { address_details, city, state, pin_code } = req.body;
  
  // Basic validation
  if (!address_details || !city || !state || !pin_code) {
    res.status(400).json({ error: 'All address fields are required' });
    return;
  }
  
  addressModel.updateAddress(id, { address_details, city, state, pin_code }, (err, address) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    res.json({
      message: 'Address updated successfully',
      data: address
    });
  });
};

// Delete an address
const deleteAddress = (req, res) => {
  const id = req.params.id;
  
  addressModel.deleteAddress(id, (err) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    res.json({ message: 'Address deleted successfully' });
  });
};

module.exports = {
  getAddressesByCustomerId,
  createAddress,
  updateAddress,
  deleteAddress
};