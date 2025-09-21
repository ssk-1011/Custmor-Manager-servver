const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Database path
const dbPath = path.join(__dirname, '..', 'data', 'database.db');

// Create data directory if it doesn't exist
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log('Created data directory:', dataDir);
}

// Connect to database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
    process.exit(1);
  }
  console.log('Connected to SQLite database for initialization');
});

// Initialize database with schema and sample data
function initializeDatabase() {
  console.log('Initializing database...');
  
  db.serialize(() => {
    // Enable foreign keys
    db.run('PRAGMA foreign_keys = ON');
    
    // Create customers table
    db.run(`CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      phone_number TEXT NOT NULL UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('Error creating customers table:', err.message);
      } else {
        console.log('Customers table ready');
      }
    });

    // Create addresses table
    db.run(`CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      address_details TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE
    )`, (err) => {
      if (err) {
        console.error('Error creating addresses table:', err.message);
      } else {
        console.log('Addresses table ready');
      }
    });

    // Create indexes for better performance
    db.run('CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone_number)');
    db.run('CREATE INDEX IF NOT EXISTS idx_addresses_customer ON addresses(customer_id)');
    db.run('CREATE INDEX IF NOT EXISTS idx_addresses_city ON addresses(city)');
    db.run('CREATE INDEX IF NOT EXISTS idx_addresses_state ON addresses(state)');
    
    console.log('Database indexes created');
    
    // Check if sample data already exists
    db.get('SELECT COUNT(*) as count FROM customers', (err, row) => {
      if (err) {
        console.error('Error checking for existing data:', err.message);
        return;
      }
      
      if (row.count === 0) {
        console.log('Inserting sample data...');
        insertSampleData();
      } else {
        console.log('Database already contains data. Skipping sample data insertion.');
        db.close((err) => {
          if (err) {
            console.error('Error closing database:', err.message);
          } else {
            console.log('Database initialization complete!');
          }
        });
      }
    });
  });
}

// Insert sample data
function insertSampleData() {
  // Insert sample customers
  const insertCustomer = db.prepare(`INSERT INTO customers (first_name, last_name, phone_number) VALUES (?, ?, ?)`);
  
  const customers = [
    ['Rajesh', 'Kumar', '9876543210'],
    ['Priya', 'Sharma', '8765432109'],
    ['Amit', 'Patel', '7654321098'],
    ['Sneha', 'Singh', '6543210987'],
    ['Vikram', 'Malhotra', '5432109876']
  ];
  
  customers.forEach((customer, index) => {
    insertCustomer.run(customer, function(err) {
      if (err) {
        console.error('Error inserting customer:', err.message);
      } else if (index === customers.length - 1) {
        insertCustomer.finalize();
        insertSampleAddresses();
      }
    });
  });
}

// Insert sample addresses
function insertSampleAddresses() {
  const insertAddress = db.prepare(`INSERT INTO addresses (customer_id, address_details, city, state, pin_code) VALUES (?, ?, ?, ?, ?)`);
  
  const addresses = [
    [1, '123 Main Street, Apartment 4B', 'Mumbai', 'Maharashtra', '400001'],
    [1, '45 Ocean View Road', 'Goa', 'Goa', '403001'],
    [2, '78 Park Avenue', 'Delhi', 'Delhi', '110001'],
    [3, '22 Gandhi Road', 'Ahmedabad', 'Gujarat', '380001'],
    [3, '10 River Side Society', 'Vadodara', 'Gujarat', '390001'],
    [4, '56 Hill View Apartments', 'Bangalore', 'Karnataka', '560001'],
    [5, '90 Commercial Street', 'Chennai', 'Tamil Nadu', '600001'],
    [5, '32 Beach Road', 'Pondicherry', 'Puducherry', '605001'],
    [5, '15 Temple Street', 'Madurai', 'Tamil Nadu', '625001']
  ];
  
  addresses.forEach((address, index) => {
    insertAddress.run(address, function(err) {
      if (err) {
        console.error('Error inserting address:', err.message);
      } else if (index === addresses.length - 1) {
        insertAddress.finalize();
        completeInitialization();
      }
    });
  });
}

// Complete initialization
function completeInitialization() {
  console.log('Sample data inserted successfully');
  
  // Verify the data
  db.get('SELECT COUNT(*) as count FROM customers', (err, row) => {
    if (err) {
      console.error('Error counting customers:', err.message);
    } else {
      console.log(`Total customers: ${row.count}`);
    }
  });
  
  db.get('SELECT COUNT(*) as count FROM addresses', (err, row) => {
    if (err) {
      console.error('Error counting addresses:', err.message);
    } else {
      console.log(`Total addresses: ${row.count}`);
    }
    
    // Close database connection
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err.message);
      } else {
        console.log('Database connection closed');
        console.log('\nDatabase initialization complete!');
        console.log('You can now start your server with: npm start');
      }
    });
  });
}

// Run initialization
initializeDatabase();