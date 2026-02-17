// Global error handler middleware
export function errorHandler(err, req, res, next) {
  console.error('Error:', err);

  // Don't expose stack traces in production
  const isDevelopment = process.env.NODE_ENV !== 'production';

  // Default error
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let details = null;

  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    details = err.details;
  } else if (err.name === 'DatabaseError') {
    statusCode = 500;
    message = 'Database operation failed';
    details = isDevelopment ? err.message : null;
  } else if (err.code === 'SQLITE_ERROR') {
    statusCode = 500;
    message = 'Database error occurred';
    details = isDevelopment ? err.message : null;
  }

  // Send error response
  res.status(statusCode).json({
    error: true,
    message,
    ...(details && { details: isDevelopment ? details : undefined }),
    ...(isDevelopment && { stack: err.stack })
  });
}

// 404 handler
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: true,
    message: 'Endpoint not found',
    path: req.path
  });
}

