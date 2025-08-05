import { applyDecorators } from '@nestjs/common';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';

interface ApiFileOptions {
  fieldName?: string;
  required?: boolean;
}

export function ApiFile(options: ApiFileOptions = {}): MethodDecorator {
  const { fieldName = 'file', required = true } = options;

  return applyDecorators(
    ApiConsumes('multipart/form-data'),
    ApiBody({
      required,
      schema: {
        type: 'object',
        properties: {
          [fieldName]: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    }),
  );
}
