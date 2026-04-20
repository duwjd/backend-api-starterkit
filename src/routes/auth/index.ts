import type { FastifyInstance } from 'fastify';
import { hash, compare } from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { users } from '../../db/schema.js';
import {
  registerBodySchema,
  loginBodySchema,
  registerJsonSchema,
  loginJsonSchema,
} from './schemas.js';

const errorSchema = {
  type: 'object',
  properties: {
    statusCode: { type: 'number' },
    error: { type: 'string' },
    message: {},
  },
} as const;

/** @param app Fastify instance */
export async function authRoutes(app: FastifyInstance): Promise<void> {
  app.post(
    '/auth/register',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Register a new user',
        body: registerJsonSchema,
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string', format: 'uuid' },
              name: { type: 'string' },
              email: { type: 'string', format: 'email' },
              createdAt: { type: 'string', format: 'date-time' },
            },
          },
          400: errorSchema,
          409: errorSchema,
        },
      },
    },
    async (request, reply) => {
      const parsed = registerBodySchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: parsed.error.flatten().fieldErrors,
        });
      }

      const { name, email, password } = parsed.data;

      const existing = db.select().from(users).where(eq(users.email, email)).get();
      if (existing) {
        return reply.status(409).send({
          statusCode: 409,
          error: 'Conflict',
          message: 'A user with this email already exists',
        });
      }

      const passwordHash = await hash(password, 12);
      const id = uuidv4();

      const newUser = db
        .insert(users)
        .values({ id, name, email, passwordHash })
        .returning({
          id: users.id,
          name: users.name,
          email: users.email,
          createdAt: users.createdAt,
        })
        .get();

      return reply.status(201).send(newUser);
    },
  );

  app.post(
    '/auth/login',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Login and receive JWT token',
        body: loginJsonSchema,
        response: {
          200: {
            type: 'object',
            properties: {
              token: { type: 'string', description: 'JWT Bearer token' },
              expiresIn: { type: 'string' },
              user: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  name: { type: 'string' },
                  email: { type: 'string' },
                },
              },
            },
          },
          400: errorSchema,
          401: errorSchema,
        },
      },
    },
    async (request, reply) => {
      const parsed = loginBodySchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: parsed.error.flatten().fieldErrors,
        });
      }

      const { email, password } = parsed.data;

      const user = db.select().from(users).where(eq(users.email, email)).get();
      if (!user) {
        return reply.status(401).send({
          statusCode: 401,
          error: 'Unauthorized',
          message: 'Invalid email or password',
        });
      }

      const passwordMatch = await compare(password, user.passwordHash);
      if (!passwordMatch) {
        return reply.status(401).send({
          statusCode: 401,
          error: 'Unauthorized',
          message: 'Invalid email or password',
        });
      }

      const token = app.jwt.sign({ sub: user.id, email: user.email });

      return reply.send({
        token,
        expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
        user: { id: user.id, name: user.name, email: user.email },
      });
    },
  );
}
