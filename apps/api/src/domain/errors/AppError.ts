export type ErrorDetails = Record<string, string[]>;

export abstract class AppError extends Error {
  abstract readonly statusCode: number;

  constructor(
    readonly code: string,
    message: string,
    readonly details?: ErrorDetails,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  readonly statusCode = 422;

  constructor(message = "Dados inválidos.", details?: ErrorDetails, code = "VALIDATION_ERROR") {
    super(code, message, details);
  }
}

export class UnauthorizedError extends AppError {
  readonly statusCode = 401;

  constructor(code = "UNAUTHENTICATED", message = "Faça login para continuar.") {
    super(code, message);
  }
}

export class NotFoundError extends AppError {
  readonly statusCode = 404;

  constructor(code = "NOT_FOUND", message = "Recurso não encontrado.") {
    super(code, message);
  }
}

export class ConflictError extends AppError {
  readonly statusCode = 409;

  constructor(code: string, message: string, details?: ErrorDetails) {
    super(code, message, details);
  }
}

export class TooManyRequestsError extends AppError {
  readonly statusCode = 429;

  constructor(
    code = "TOO_MANY_REQUESTS",
    message = "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente.",
  ) {
    super(code, message);
  }
}
