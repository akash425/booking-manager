import { errorResponseSchema } from './common';

// Shared response schemas
export const bookingResponseSchema = {
  type: 'object',
  properties: {
    _id: {
      type: 'string',
      description: 'Unique booking identifier',
    },
    customerName: {
      type: 'string',
      description: 'Name of the customer',
    },
    date: {
      type: 'string',
      format: 'date-time',
      description: 'Booking date',
    },
    time: {
      type: 'string',
      description: 'Booking time',
    },
    status: {
      type: 'string',
      enum: ['pending', 'confirmed', 'cancelled'],
      description: 'Current status of the booking',
    },
    notes: {
      type: 'string',
      description: 'Additional notes for the booking',
    },
    createdAt: {
      type: 'string',
      format: 'date-time',
      description: 'Timestamp when the booking was created',
    },
    updatedAt: {
      type: 'string',
      format: 'date-time',
      description: 'Timestamp when the booking was last updated',
    },
  },
};

// Re-export for backward compatibility
export { errorResponseSchema } from './common';

// Route schemas
export const createBookingSchema = {
  description: 'Create a new booking',
  tags: ['bookings'],
  security: [{ bearerAuth: [] }],
  body: {
    type: 'object',
    required: ['customerName', 'date', 'time'],
    properties: {
      customerName: {
        type: 'string',
        minLength: 1,
        description: 'Name of the customer making the booking',
        example: 'John Doe',
      },
      date: {
        type: 'string',
        format: 'date',
        description: 'Date of the booking in ISO format (YYYY-MM-DD)',
        example: '2024-12-25',
      },
      time: {
        type: 'string',
        minLength: 1,
        description: 'Time of the booking',
        example: '14:00',
      },
      notes: {
        type: 'string',
        description: 'Optional additional notes for the booking',
        example: 'Window seat preferred',
      },
    },
    example: {
      customerName: 'John Doe',
      date: '2024-12-25',
      time: '14:00',
      notes: 'Window seat preferred',
    },
  },
  response: {
    201: {
      description: 'Booking created successfully',
      ...bookingResponseSchema,
    },
    400: {
      description: 'Validation error',
      ...errorResponseSchema,
    },
    401: {
      description: 'Unauthorized - Invalid or missing token',
      ...errorResponseSchema,
    },
    500: {
      description: 'Internal server error',
      ...errorResponseSchema,
    },
  },
};

export const getBookingsSchema = {
  description: 'Get all bookings',
  tags: ['bookings'],
  security: [{ bearerAuth: [] }],
  response: {
    200: {
      description: 'List of all bookings',
      type: 'array',
      items: bookingResponseSchema,
    },
    401: {
      description: 'Unauthorized - Invalid or missing token',
      ...errorResponseSchema,
    },
    500: {
      description: 'Internal server error',
      ...errorResponseSchema,
    },
  },
};

export const updateBookingSchema = {
  description: 'Update booking status',
  tags: ['bookings'],
  security: [{ bearerAuth: [] }],
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: {
        type: 'string',
        description: 'Booking ID (MongoDB ObjectId)',
        example: '507f1f77bcf86cd799439011',
      },
    },
  },
  body: {
    type: 'object',
    required: ['status'],
    properties: {
      status: {
        type: 'string',
        enum: ['pending', 'confirmed', 'cancelled'],
        description: 'New status for the booking',
        example: 'confirmed',
      },
    },
    example: {
      status: 'confirmed',
    },
  },
  response: {
    200: {
      description: 'Booking updated successfully',
      ...bookingResponseSchema,
    },
    400: {
      description: 'Validation error',
      ...errorResponseSchema,
    },
    401: {
      description: 'Unauthorized - Invalid or missing token',
      ...errorResponseSchema,
    },
    404: {
      description: 'Booking not found',
      ...errorResponseSchema,
    },
    500: {
      description: 'Internal server error',
      ...errorResponseSchema,
    },
  },
};

export const deleteBookingSchema = {
  description: 'Delete a booking',
  tags: ['bookings'],
  security: [{ bearerAuth: [] }],
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: {
        type: 'string',
        description: 'Booking ID (MongoDB ObjectId)',
        example: '507f1f77bcf86cd799439011',
      },
    },
  },
  response: {
    200: {
      description: 'Booking deleted successfully',
      type: 'object',
      properties: {
        message: {
          type: 'string',
          description: 'Success message',
          example: 'Booking deleted successfully',
        },
      },
    },
    400: {
      description: 'Validation error',
      ...errorResponseSchema,
    },
    401: {
      description: 'Unauthorized - Invalid or missing token',
      ...errorResponseSchema,
    },
    404: {
      description: 'Booking not found',
      ...errorResponseSchema,
    },
    500: {
      description: 'Internal server error',
      ...errorResponseSchema,
    },
  },
};

