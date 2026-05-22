/**
 * Global error-handling middleware.
 * Catches any error thrown or passed via next(err) and returns
 * a consistent JSON response.
 */
const errorHandler = (err, _req, res, _next) => {
  // If status is still 200 (default), override to 500
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    message: err.message,
    // Only include stack trace in development
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};

export default errorHandler;
