import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { randomUUID } from 'crypto';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    // Default values
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let body: any = {
      status: 500,
      error: 'Internal Server Error',
      message: 'An unexpected error occurred. Please try again later.',
      traceId: randomUUID(),
    };

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse() as any;
      const message =
        (typeof res === 'object' && (res.message || res.error)) ||
        exception.message ||
        undefined;

      switch (status) {
        case HttpStatus.BAD_REQUEST: {
          // Attempt to map validation errors if present
          const details = Array.isArray(res?.message)
            ? res.message.map((m: any) =>
                typeof m === 'string' ? { field: undefined, issue: m } : m,
              )
            : undefined;
          body = {
            status: 400,
            error: 'Bad Request',
            message: message || 'The request contained invalid data.',
            ...(details ? { details } : {}),
          };
          break;
        }
        case HttpStatus.UNAUTHORIZED: {
          body = {
            status: 401,
            error: 'Unauthorized',
            message:
              message ||
              'Access denied. A valid authentication token is required.',
            code: res?.code || 'UNAUTHORIZED',
          };
          break;
        }
        case HttpStatus.FORBIDDEN: {
          body = {
            status: 403,
            error: 'Forbidden',
            message:
              message || 'You do not have permission to perform this action.',
            ...(res?.requiredRole ? { requiredRole: res.requiredRole } : {}),
          };
          break;
        }
        case HttpStatus.NOT_FOUND: {
          body = {
            status: 404,
            error: 'Not Found',
            message: message || 'Resource not found.',
          };
          break;
        }
        default: {
          body = {
            status,
            error: res?.error || HttpStatus[status] || 'Error',
            message: message || 'Request failed.',
          };
        }
      }
    } else {
      // Non-HTTP exceptions
      // Optionally log (omitted here per instructions)
    }

    // Include request context here if needed in the future

    response.status(status).json(body);
  }
}
