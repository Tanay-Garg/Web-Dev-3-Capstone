function notFound(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(error, _req, res, _next) {
  console.error(error);
  if (error.name === 'CastError') return res.status(400).json({ message: 'That ID is not valid.' });
  if (error.code === 11000) return res.status(409).json({ message: 'That value is already in use.' });
  if (error.name === 'ValidationError') return res.status(400).json({ message: Object.values(error.errors).map((entry) => entry.message).join(' ') });
  return res.status(error.statusCode || 500).json({ message: error.message || 'Something went wrong on the server.' });
}

module.exports = { notFound, errorHandler };
