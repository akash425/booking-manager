import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { Booking, BookingStatus } from '../models/booking';
import mongoose from 'mongoose';
import {
  createBookingSchema,
  getBookingsSchema,
  updateBookingSchema,
  deleteBookingSchema,
} from '../schemas/bookings';
import { authenticate } from '../middleware/auth';

interface CreateBookingBody {
  customerName: string;
  date: string; // ISO date string
  time: string;
  notes?: string;
}

interface UpdateBookingParams {
  id: string;
}

interface UpdateBookingBody {
  status: BookingStatus;
}

export async function bookingRoutes(fastify: FastifyInstance): Promise<void> {
  // Apply authentication middleware to all routes in this plugin
  fastify.addHook('onRequest', authenticate);

  // POST /bookings - Create a new booking
  fastify.post<{ Body: CreateBookingBody }>(
    '/bookings',
    { schema: createBookingSchema },
    async (request: FastifyRequest<{ Body: CreateBookingBody }>, reply: FastifyReply) => {
      try {
        const { customerName, date, time, notes } = request.body;

        // Validate date
        const bookingDate = new Date(date);
        if (isNaN(bookingDate.getTime())) {
          return reply.status(400).send({
            error: 'Validation Error',
            message: 'Invalid date format',
          });
        }

        const booking = new Booking({
          customerName,
          date: bookingDate,
          time,
          notes,
        });

        const savedBooking = await booking.save();
        return reply.status(201).send(savedBooking);
      } catch (error) {
        if (error instanceof mongoose.Error.ValidationError) {
          return reply.status(400).send({
            error: 'Validation Error',
            message: error.message,
          });
        }
        fastify.log.error(error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to create booking',
        });
      }
    }
  );

  // GET /bookings - List all bookings
  fastify.get('/bookings', { schema: getBookingsSchema }, async (_request: FastifyRequest, reply: FastifyReply) => {
    try {
      const bookings = await Booking.find().sort({ createdAt: -1 });
      return reply.send(bookings);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to fetch bookings',
      });
    }
  });

  // PATCH /bookings/:id - Update booking status
  fastify.patch<{ Params: UpdateBookingParams; Body: UpdateBookingBody }>(
    '/bookings/:id',
    { schema: updateBookingSchema },
    async (
      request: FastifyRequest<{ Params: UpdateBookingParams; Body: UpdateBookingBody }>,
      reply: FastifyReply
    ) => {
      try {
        const { id } = request.params;
        const { status } = request.body;

        // Validate MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(id)) {
          return reply.status(400).send({
            error: 'Validation Error',
            message: 'Invalid booking ID format',
          });
        }

        const booking = await Booking.findByIdAndUpdate(
          id,
          { status },
          { new: true, runValidators: true }
        );

        if (!booking) {
          return reply.status(404).send({
            error: 'Not Found',
            message: 'Booking not found',
          });
        }

        return reply.send(booking);
      } catch (error) {
        if (error instanceof mongoose.Error.ValidationError) {
          return reply.status(400).send({
            error: 'Validation Error',
            message: error.message,
          });
        }
        fastify.log.error(error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to update booking',
        });
      }
    }
  );

  // DELETE /bookings/:id - Delete a booking
  fastify.delete<{ Params: UpdateBookingParams }>(
    '/bookings/:id',
    { schema: deleteBookingSchema },
    async (
      request: FastifyRequest<{ Params: UpdateBookingParams }>,
      reply: FastifyReply
    ) => {
      try {
        const { id } = request.params;

        // Validate MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(id)) {
          return reply.status(400).send({
            error: 'Validation Error',
            message: 'Invalid booking ID format',
          });
        }

        const booking = await Booking.findByIdAndDelete(id);

        if (!booking) {
          return reply.status(404).send({
            error: 'Not Found',
            message: 'Booking not found',
          });
        }

        return reply.send({
          message: 'Booking deleted successfully',
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to delete booking',
        });
      }
    }
  );
}

