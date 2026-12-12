import { logSecurityEvent } from '../utils/logger.js';

const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode =
    err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message;

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier';
  }

  if (err.name === 'ValidationError' && statusCode === 500) {
    statusCode = 400;
  }

  if (err.code === 11000 && statusCode === 500) {
    statusCode = 409;
    message = 'Duplicate value violates unique constraint';
  }

  // Handle Mongoose pre-validate hook errors cleanly
  if (
    statusCode === 500 &&
    (message.includes('Duplicate SKU detected') ||
      message.includes('Duplicate variant combination') ||
      message.includes('MRP cannot be less than selling price'))
  ) {
    statusCode = 400;
  }

  if (statusCode >= 500) {
    logSecurityEvent('error', 'server.error', {
      method: req.method,
      path: req.originalUrl,
      statusCode,
      errorName: err.name,
      errorMessage: err.message,
      userId: req.user?._id?.toString() || null,
    });
    if (process.env.NODE_ENV === 'production') {
      message = 'Internal server error';
    }
  }

  res.status(statusCode).json({
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

export { notFound, errorHandler };
