export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      error: 'Uploaded file exceeds the 5 MB size limit.',
    });
  }

  if (err?.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      error: 'Validation failed',
      details,
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      error: 'Invalid identifier format.',
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      error: 'A duplicate record already exists.',
    });
  }

  const status = err.statusCode || 500;
  if (status >= 500) {
    console.error('[API Error]', err);
  }

  res.status(status).json({
    error: err.message || 'Internal server error',
  });
}
