// Middleware for unmatched routes (നിലവിലില്ലാത്ത API routes വന്നാൽ 404 error നൽകുന്നു)
const notFound = (req, res, next) => {
  const error = new Error('Route not found');
  error.statusCode = 404;
  next(error);
};

// Centralized error-handling middleware (എല്ലാ backend errors-ഉം ഒരുമിച്ച് കൈകാര്യം ചെയ്യുന്ന middleware)
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Log safe error details on the backend for debugging (never log passwords or secrets)
  console.error(`[Error ${statusCode}] ${err.name || 'Error'}: ${err.message}`);

  // Invalid JSON syntax in request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON request body';
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
  }

  // Invalid MongoDB ObjectId format
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier';
  }

  // MongoDB duplicate index constraint error (ഉദാഹരണത്തിന് ഒരേ email വീണ്ടും വന്നാൽ)
  if (err.code === 11000) {
    statusCode = 409;
    if (err.keyPattern && err.keyPattern.createdBy && err.keyPattern.email) {
      message = 'A customer with this email already exists';
    } else if (err.keyPattern && err.keyPattern.email) {
      message = 'Email is already registered';
    } else {
      const duplicateFields = Object.keys(err.keyPattern || {}).join(', ');
      message = duplicateFields
        ? `Duplicate value for field(s): ${duplicateFields}`
        : 'Duplicate key error';
    }
  }

  // Avoid exposing internal details for 500 errors in production
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal server error';
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = {
  notFound,
  errorHandler,
};
