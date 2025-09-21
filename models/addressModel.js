const db = require('../config/database');

// Get all addresses for a customer
const getAddressesByCustomerId = (customerId, callback) => {
  const sql = `SELECT * FROM addresses WHERE customer_id = ? ORDER BY created_at DESC`;
  db.all(sql, [customerId], callback);
};

// Get address by ID
const getAddressById = (id, callback) => {
  const sql = `SELECT * FROM addresses WHERE id = ?`;
  db.get(sql, [id], callback);
};

// Create a new address
const createAddress = (addressData, callback) => {
  const { customer_id, address_details, city, state, pin_code } = addressData;
  const sql = `INSERT INTO addresses (customer_id, address_details, city, state, pin_code) VALUES (?, ?, ?, ?, ?)`;
  
  db.run(sql, [customer_id, address_details, city, state, pin_code], function(err) {
    if (err) {
      callback(err, null);
    } else {
      callback(null, { id: this.lastID, ...addressData });
    }
  });
};

// Update an address
const updateAddress = (id, addressData, callback) => {
  const { address_details, city, state, pin_code } = addressData;
  const sql = `UPDATE addresses SET address_details = ?, city = ?, state = ?, pin_code = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
  
  db.run(sql, [address_details, city, state, pin_code, id], function(err) {
    if (err) {
      callback(err, null);
    } else {
      callback(null, { id: id, ...addressData });
    }
  });
};

// Delete an address
const deleteAddress = (id, callback) => {
  const sql = `DELETE FROM addresses WHERE id = ?`;
  
  db.run(sql, [id], function(err) {
    if (err) {
      callback(err);
    } else {
      callback(null);
    }
  });
};

module.exports = {
  getAddressesByCustomerId,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress
};