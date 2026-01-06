import { errorResponseSchema } from './common';

export const loginResponseSchema = {
  type: 'object',
  properties: {
    token: {
      type: 'string',
      description: 'JWT authentication token',
    },
    username: {
      type: 'string',
      description: 'Authenticated username',
    },
  },
};

export const loginSchema = {
  description: 'Authenticate user and receive JWT token',
  tags: ['authentication'],
  body: {
    type: 'object',
    required: ['username', 'password'],
    properties: {
      username: {
        type: 'string',
        minLength: 1,
        description: 'Username for authentication',
        example: 'admin',
      },
      password: {
        type: 'string',
        minLength: 1,
        description: 'Password for authentication',
        example: 'password',
      },
    },
    example: {
      username: 'admin',
      password: 'password',
    },
  },
  response: {
    200: {
      description: 'Authentication successful',
      ...loginResponseSchema,
    },
    401: {
      description: 'Invalid credentials',
      ...errorResponseSchema,
    },
    500: {
      description: 'Internal server error',
      ...errorResponseSchema,
    },
  },
};

