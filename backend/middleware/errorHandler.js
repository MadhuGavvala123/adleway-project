function notFoundHandler(req, res, _next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    message = messages.join('. ') || 'Validation error.';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier.';
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `An entry with this ${field} already exists.`;
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = `Image exceeds the maximum allowed size of ${process.env.MAX_UPLOAD_MB || 5} MB.`;
  } else if (err.code === 'LIMIT_FILE_COUNT') {
    statusCode = 400;
    message = 'Too many files uploaded at once (max 12).';
  }

  if (statusCode >= 500) {
    console.error('[ServerError]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = { notFoundHandler, errorHandler };
