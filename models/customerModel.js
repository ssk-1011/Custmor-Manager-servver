const db = require('../config/database');

// Get all customers with optional search, filters, and pagination
const getAllCustomers = (params, callback) => {
  let sql = `
    SELECT c.*, 
           (SELECT COUNT(*) FROM addresses a WHERE a.customer_id = c.id) as address_count
    FROM customers c 
    WHERE 1=1
  `;
  let conditions = [];
  let values = [];

  // Add search conditions
  if (params.search) {
    sql += ` AND (c.first_name LIKE ? OR c.last_name LIKE ? OR c.phone_number LIKE ?)`;
    conditions.push(`%${params.search}%`, `%${params.search}%`, `%${params.search}%`);
  }

  // Add filter conditions
  if (params.city) {
    sql += ` AND EXISTS (SELECT 1 FROM addresses a WHERE a.customer_id = c.id AND a.city = ?)`;
    conditions.push(params.city);
  }

  if (params.state) {
    sql += ` AND EXISTS (SELECT 1 FROM addresses a WHERE a.customer_id = c.id AND a.state = ?)`;
    conditions.push(params.state);
  }

  // Add sorting
  const sortBy = params.sortBy || 'last_name';
  const sortOrder = params.sortOrder || 'ASC';
  sql += ` ORDER BY ${sortBy} ${sortOrder}`;

  // Add pagination
  if (params.page && params.limit) {
    const offset = (params.page - 1) * params.limit;
    sql += ` LIMIT ? OFFSET ?`;
    conditions.push(params.limit, offset);
  }

  db.all(sql, conditions, callback);
};

// Get customer by ID
const getCustomerById = (id, callback) => {
  const sql = `
    SELECT c.*, 
           json_group_array(
             json_object(
               'id', a.id, 
               'address_details', a.address_details, 
               'city', a.city, 
               'state', a.state, 
               'pin_code', a.pin_code,
               'created_at', a.created_at,
               'updated_at', a.updated_at
             )
           ) as addresses
    FROM customers c
    LEFT JOIN addresses a ON c.id = a.customer_id
    WHERE c.id = ?
    GROUP BY c.id
  `;
  
  db.get(sql, [id], (err, row) => {
    if (err) {
      callback(err, null);
    } else if (row) {
      // Parse addresses JSON
      const customer = {
        ...row,
        addresses: row.addresses ? JSON.parse(row.addresses) : []
      };
      callback(null, customer);
    } else {
      callback(null, null);
    }
  });
};

// Create a new customer
const createCustomer = (customerData, callback) => {
  const { first_name, last_name, phone_number } = customerData;
  const sql = `INSERT INTO customers (first_name, last_name, phone_number) VALUES (?, ?, ?)`;
  
  db.run(sql, [first_name, last_name, phone_number], function(err) {
    if (err) {
      callback(err, null);
    } else {
      callback(null, { id: this.lastID, ...customerData });
    }
  });
};

// Update a customer
const updateCustomer = (id, customerData, callback) => {
  const { first_name, last_name, phone_number } = customerData;
  const sql = `UPDATE customers SET first_name = ?, last_name = ?, phone_number = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
  
  db.run(sql, [first_name, last_name, phone_number, id], function(err) {
    if (err) {
      callback(err, null);
    } else {
      callback(null, { id: id, ...customerData });
    }
  });
};

// Delete a customer
const deleteCustomer = (id, callback) => {
  const sql = `DELETE FROM customers WHERE id = ?`;
  
  db.run(sql, [id], function(err) {
    if (err) {
      callback(err);
    } else {
      callback(null);
    }
  });
};

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer
};