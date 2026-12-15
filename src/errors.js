// Domain errors. The error handler in app.js maps them to HTTP status codes,
// so services and repositories never deal with HTTP directly.

class AppError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
    if (details) this.details = details;
  }
}

class ValidationError extends AppError {
  constructor(details) {
    super('Validation failed', 400, details);
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Not found') {
    super(message, 404);
  }
}

class ConflictError extends AppError {
  constructor(message, details) {
    super(message, 409, details);
  }
}

module.exports = { AppError, ValidationError, NotFoundError, ConflictError };
