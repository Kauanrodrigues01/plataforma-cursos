import { ApiResponse } from '@nestjs/swagger';
import { ValidationMessages } from 'src/common/messages/validation-messages';

interface ExceptionExampleOptions {
  message?: string[] | string;
  description?: string;
}

export const ApiBadRequestResponse = (
  options: ExceptionExampleOptions = {},
): MethodDecorator =>
  ApiResponse({
    status: 400,
    description: options.description ?? 'Dados inválidos',
    schema: {
      example: {
        message: options.message ?? [ValidationMessages.REQUIRED('email')],
        error: 'Bad Request',
        statusCode: 400,
        timestamp: new Date().toISOString(),
      },
    },
  });

export const ApiNotFoundResponse = (
  options: ExceptionExampleOptions = {},
): MethodDecorator =>
  ApiResponse({
    status: 404,
    description: options.description ?? 'Não encontrado',
    schema: {
      example: {
        message: options.message ?? 'Recurso não encontrado',
        error: 'Not Found',
        statusCode: 404,
        timestamp: new Date().toISOString(),
      },
    },
  });

export const ApiInternalServerErrorResponse = (
  options: ExceptionExampleOptions = {},
): MethodDecorator =>
  ApiResponse({
    status: 500,
    description: options.description ?? 'Erro interno do servidor',
    schema: {
      example: {
        message: options.message ?? 'Erro inesperado no servidor',
        error: 'Internal Server Error',
        statusCode: 500,
        timestamp: new Date().toISOString(),
      },
    },
  });

export const ApiUnauthorizedResponse = (
  options: ExceptionExampleOptions = {},
): MethodDecorator =>
  ApiResponse({
    status: 401,
    description: options.description ?? 'Credenciais inválidas',
    schema: {
      example: {
        message: options.message ?? 'Email ou senha inválidos',
        error: 'Unauthorized',
        statusCode: 401,
        timestamp: new Date().toISOString(),
      },
    },
  });
