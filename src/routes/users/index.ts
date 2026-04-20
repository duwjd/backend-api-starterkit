import type { FastifyInstance } from 'fastify';
import { hash } from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { users } from '../../db/schema.js';
import { authenticate } from '../../hooks/authenticate.js';
import {
  updateUserSchema,
  updateUserJsonSchema,
  userResponseSchema,
} from './schemas.js';

const securitySchema = { security: [{ BearerAuth: [] }] };

const userSelect = {
  id: users.id,
  name: users.name,
  email: users.email,
  createdAt: users.createdAt,
  updatedAt: users.updatedAt,
};

/** @param app Fastify instance */
export async function userRoutes(app: FastifyInstance): Promise<void> {
  app.addHook('onRequest', authenticate);

  app.get(
    '/users',
    {
      schema: {
        tags: ['Users'],
        summary: 'List all users',
        ...securitySchema,
        response: {
          200: { type: 'array', items: userResponseSchema },
        },
      },
    },
    async () => db.select(userSelect).from(users).all(),
  );

  app.get<{ Params: { id: string } }>(
    '/users/:id',
    {
      schema: {
        tags: ['Users'],
        summary: 'Get a user by ID',
        ...securitySchema,
        params: {
          type: 'object',
          properties: { id: { type: 'string', format: 'uuid' } },
        },
        response: {
          200: userResponseSchema,
          404: {
            type: 'object',
            properties: {
              statusCode: { type: 'number' },
              error: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      const user = db.select(userSelect).from(users).where(eq(users.id, id)).get();
      if (!user) {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: `User with id '${id}' not found`,
        });
      }
      return user;
    },
  );

  app.patch<{ Params: { id: string } }>(
    '/users/:id',
    {
      schema: {
        tags: ['Users'],
        summary: 'Update own user profile',
        description: 'Users may only update their own profile.',
        ...securitySchema,
        params: {
          type: 'object',
          properties: { id: { type: 'string', format: 'uuid' } },
        },
        body: updateUserJsonSchema,
        response: {
          200: userResponseSchema,
          403: {
            type: 'object',
            properties: {
              statusCode: { type: 'number' },
              error: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params;

      if (request.user.sub !== id) {
        return reply.status(403).send({
          statusCode: 403,
          error: 'Forbidden',
          message: 'You may only update your own profile',
        });
      }

      const parsed = updateUserSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.status(400).send({
          statusCode: 400,
          error: 'Bad Request',
          message: parsed.error.flatten().fieldErrors,
        });
      }

      const { name, email, password } = parsed.data;

      if (email) {
        const existing = db.select().from(users).where(eq(users.email, email)).get();
        if (existing && existing.id !== id) {
          return reply.status(409).send({
            statusCode: 409,
            error: 'Conflict',
            message: 'Email is already in use by another account',
          });
        }
      }

      const updates: Record<string, string> = {
        updatedAt: new Date().toISOString(),
      };
      if (name) updates['name'] = name;
      if (email) updates['email'] = email;
      if (password) updates['passwordHash'] = await hash(password, 12);

      const updated = db
        .update(users)
        .set(updates)
        .where(eq(users.id, id))
        .returning(userSelect)
        .get();

      if (!updated) {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: `User with id '${id}' not found`,
        });
      }

      return updated;
    },
  );

  app.delete<{ Params: { id: string } }>(
    '/users/:id',
    {
      schema: {
        tags: ['Users'],
        summary: 'Delete own user account',
        description: 'Users may only delete their own account.',
        ...securitySchema,
        params: {
          type: 'object',
          properties: { id: { type: 'string', format: 'uuid' } },
        },
        response: {
          204: { type: 'null', description: 'User deleted' },
          403: {
            type: 'object',
            properties: {
              statusCode: { type: 'number' },
              error: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params;

      if (request.user.sub !== id) {
        return reply.status(403).send({
          statusCode: 403,
          error: 'Forbidden',
          message: 'You may only delete your own account',
        });
      }

      const deleted = db
        .delete(users)
        .where(eq(users.id, id))
        .returning({ id: users.id })
        .get();

      if (!deleted) {
        return reply.status(404).send({
          statusCode: 404,
          error: 'Not Found',
          message: `User with id '${id}' not found`,
        });
      }

      return reply.status(204).send();
    },
  );
}
