
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;

  next(error);
};

const errorHandler = (error, req, res, next) => {
  console.error('Server Error:', error.message);

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || 'Internal server error.';

  // Mongoose invalid ObjectId
  if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource ID.';
  }

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(', ');
  }

  // MongoDB duplicate key error
  if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with this information already exists.';
  }

  // Hide internal server details in production
  if (statusCode >= 500) {
    message = 'Internal server error.';
  }

  if (res.headersSent) {
    return next(error);
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = {
  notFound,
  errorHandler
};
