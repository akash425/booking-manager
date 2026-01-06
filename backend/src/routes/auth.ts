import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import jwt from 'jsonwebtoken';
import { loginSchema } from '../schemas/auth';

interface LoginBody {
  username: string;
  password: string;
}

export async function authRoutes(fastify: FastifyInstance): Promise<void> {
  // POST /auth/login - Authenticate user and issue JWT
  fastify.post<{ Body: LoginBody }>(
    '/auth/login',
    { schema: loginSchema },
    async (request: FastifyRequest<{ Body: LoginBody }>, reply: FastifyReply) => {
      try {
        const { username, password } = request.body;

        // Hardcoded credentials for demo
        const DEMO_USERNAME = 'admin';
        const DEMO_PASSWORD = 'password';

        if (username !== DEMO_USERNAME || password !== DEMO_PASSWORD) {
          return reply.status(401).send({
            error: 'Unauthorized',
            message: 'Invalid username or password',
          });
        }

        const JWT_SECRET = process.env["JWT_SECRET"];
        if (!JWT_SECRET) {
          fastify.log.error('JWT_SECRET is not defined');
          return reply.status(500).send({
            error: 'Internal Server Error',
            message: 'Server configuration error',
          });
        }

        // Issue JWT token
        const token = jwt.sign({ username }, JWT_SECRET, {
          expiresIn: '24h',
        });

        return reply.send({
          token,
          username,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to authenticate',
        });
      }
    }
  );

  // POST /auth/logout - Logout user (client-side token removal, but endpoint for consistency)
  fastify.post(
    '/auth/logout',
    async (_request: FastifyRequest, reply: FastifyReply) => {
      try {
        // For JWT-based auth, logout is primarily client-side (token removal)
        // This endpoint exists for consistency and potential future token blacklisting
        return reply.send({
          message: 'Logged out successfully',
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to logout',
        });
      }
    }
  );
}

