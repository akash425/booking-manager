import 'dotenv/config';
import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { connectDB } from './db';
import { authRoutes } from './routes/auth';
import { bookingRoutes } from './routes/bookings';
import { registerSwagger } from './config/swagger';

const PORT = Number(process.env['PORT']) || 3001;

// Create Fastify instance
const app: FastifyInstance = Fastify({
  logger: true,
  ajv: {
    customOptions: {
      strict: false,
    },
  },
});

// Health check route
app.get('/health', async () => {
  return { status: 'ok' };
});

// Start server function
const start = async (): Promise<void> => {
  try {
    // Register CORS
    await app.register(cors, {
      origin: true, // Allow all origins in development, or specify: ['http://localhost:3000']
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    });

    // Register Swagger
    await registerSwagger(app, PORT);

    // Register routes (auth routes first, then protected booking routes)
    await app.register(authRoutes);
    await app.register(bookingRoutes);

    // Connect to MongoDB
    await connectDB();

    // Start the server
    await app.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`Server listening on port ${PORT}`);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  await app.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  await app.close();
  process.exit(0);
});

// Start the server if this file is run directly
if (require.main === module) {
  start();
}

// Export app for testing
export default app;

