import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';

// Envuelve toda respuesta REST en { data } (los streams SSE y GraphQL quedan fuera).
@Injectable()
export class EnvelopeInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();
    const res = context.switchToHttp().getResponse();
    if (res.getHeader?.('content-type')?.toString().includes('text/event-stream')) {
      return next.handle();
    }
    return next.handle().pipe(
      map((body) =>
        body !== undefined && body !== null && typeof body === 'object' && 'data' in body
          ? body
          : { data: body ?? null },
      ),
    );
  }
}
