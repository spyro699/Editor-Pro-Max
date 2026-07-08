import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';

// Errores en formato RFC 9457 (Problem Details for HTTP APIs).
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const body =
      exception instanceof HttpException ? exception.getResponse() : 'Internal server error';
    const detail =
      typeof body === 'string' ? body : ((body as Record<string, unknown>).message ?? body);

    res
      .status(status)
      .type('application/problem+json')
      .json({
        type: `https://api.ironflow.app/errors/${status}`,
        title: HttpStatus[status] ?? 'Error',
        status,
        detail,
      });
  }
}
