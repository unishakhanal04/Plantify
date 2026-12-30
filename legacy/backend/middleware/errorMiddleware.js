export function notFound(request, _response, next) {
  const error = new Error(`Route not found: ${request.method} ${request.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, _request, response, _next) {
  const statusCode = error.statusCode || (error.name === 'CastError' ? 400 : 500);
  response.status(statusCode).json({
    success: false,
    message: error.message || 'An unexpected error occurred.'
  });
}
