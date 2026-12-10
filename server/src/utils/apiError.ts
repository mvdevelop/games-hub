/**
 * Erro de API com status HTTP — lançado pelos services e
 * traduzido pelo middleware de erro.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, message: string, code = 'ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export const badRequest = (message: string, code = 'BAD_REQUEST') =>
  new ApiError(400, message, code);

export const unauthorized = (message = 'Não autenticado', code = 'UNAUTHORIZED') =>
  new ApiError(401, message, code);

export const forbidden = (message = 'Acesso negado', code = 'FORBIDDEN') =>
  new ApiError(403, message, code);

export const notFound = (message = 'Recurso não encontrado', code = 'NOT_FOUND') =>
  new ApiError(404, message, code);

export const conflict = (message: string, code = 'CONFLICT') =>
  new ApiError(409, message, code);

export const tooManyRequests = (message = 'Muitas requisições', code = 'RATE_LIMITED') =>
  new ApiError(429, message, code);
