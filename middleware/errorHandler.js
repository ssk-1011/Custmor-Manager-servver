const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  console.error('Stack:', err.stack);
  
  // Database errors
  if (err.message.includes('SQLITE_CONSTRAINT')) {
    return res.status(400).json({ 
      error: 'Database constraint error',
      details: err.message 
    });
  }
  
  // Default error
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
};

module.exports = errorHandler;