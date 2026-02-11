import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AxiosError } from 'axios';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(HttpExceptionFilter.name);

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let message: string | object = 'Erro interno do servidor';
        let errorDetails = null;

        if (exception instanceof AxiosError) {
            status = exception.response?.status || HttpStatus.BAD_GATEWAY;
            message = 'Erro na comunicação com a API externa';
            errorDetails = exception.response?.data || exception.message;

            this.logger.error(
                `GitHub API Error [${request.method}] ${request.url}`,
                JSON.stringify({
                    status: exception.response?.status,
                    data: exception.response?.data,
                }),
            );
        } 

        else if (exception instanceof HttpException) {
            status = exception.getStatus();
            const res = exception.getResponse();
            message = typeof res === 'string' ? res : (res as any).message || res;
        } else {
            this.logger.error(`Unhandled Error: ${exception}`);
        }

        response.status(status).json({
        statusCode: status,
        timestamp: new Date().toISOString(),
        path: request.url,
        message: message,
        ...(process.env.NODE_ENV !== 'production' && errorDetails && { details: errorDetails }),
        });
    }
}