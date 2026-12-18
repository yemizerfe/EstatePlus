import {
  AppError,
  BadRequestError,
  ConflictError,
  ForbiddenError,
  getErrorMessage,
  NotFoundError,
  ProcessingError,
  ServiceUnavailableError,
  UnauthorizedError,
  ValidationError,
} from '../../src/shared/utils/errors';

describe('error classes', () => {
  it('carry a status code and stay instanceof Error', () => {
    const error = new NotFoundError('Property');
    expect(error).toBeInstanceOf(AppError);
    expect(error).toBeInstanceOf(Error);
    expect(error.statusCode).toBe(404);
    expect(error.message).toBe('Property not found');
  });

  it('map each subclass to its HTTP status', () => {
    expect(new BadRequestError('bad').statusCode).toBe(400);
    expect(new UnauthorizedError().statusCode).toBe(401);
    expect(new ForbiddenError().statusCode).toBe(403);
    expect(new ConflictError('dup').statusCode).toBe(409);
    expect(new ProcessingError('nope').statusCode).toBe(422);
    expect(new ServiceUnavailableError('Redis').statusCode).toBe(503);
    expect(new ServiceUnavailableError('Redis').message).toBe('Redis is temporarily unavailable');
  });

  it('ValidationError keeps field messages', () => {
    const error = new ValidationError('invalid input', [{ field: 'price', message: 'must be positive' }]);
    expect(error.statusCode).toBe(422);
    expect(error.fields).toEqual([{ field: 'price', message: 'must be positive' }]);
    expect(new ValidationError('invalid').fields).toEqual([]);
  });

  it('AppError marks unexpected errors as non-operational', () => {
    expect(new AppError('boom', 500, false).isOperational).toBe(false);
    expect(new AppError('oops').statusCode).toBe(500);
  });
});

describe('getErrorMessage', () => {
  it('reads Error instances, strings and anything else', () => {
    expect(getErrorMessage(new Error('failed'))).toBe('failed');
    expect(getErrorMessage('plain')).toBe('plain');
    expect(getErrorMessage(42)).toBe('42');
  });
});
