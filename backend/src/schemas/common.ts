// Common response schemas shared across all endpoints
export const errorResponseSchema = {
  type: 'object',
  properties: {
    error: {
      type: 'string',
      description: 'Error type',
    },
    message: {
      type: 'string',
      description: 'Error message',
    },
  },
};

