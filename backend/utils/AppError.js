// Galat yang sengaja dilempar service dan middleware.
export default class AppError extends Error {
  constructor(pesan, status = 500, code = 'INTERNAL_ERROR') {
    super(pesan);
    this.pesan = pesan;
    this.status = status;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace?.(this, AppError);
  }
}
