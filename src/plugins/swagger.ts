import fastifySwagger from '@fastify/swagger';
import scalarApiReference from '@scalar/fastify-api-reference';
import type { FastifyInstance } from 'fastify';

/** @param app Fastify instance */
export async function swaggerPlugin(app: FastifyInstance): Promise<void> {
  await app.register(fastifySwagger, {
    openapi: {
      openapi: '3.1.0',
      info: {
        title: 'Backend API Starter Kit',
        description:
          'A production-ready REST API starter kit built with Fastify 5, Drizzle ORM, and TypeScript.',
        version: '1.0.0',
        contact: {
          name: 'API Support',
          url: 'https://github.com/duwjd/backend-api-starterkit',
        },
        license: {
          name: 'MIT',
          url: 'https://opensource.org/licenses/MIT',
        },
      },
      servers: [
        {
          url: 'http://localhost:3000',
          description: 'Local development server',
        },
      ],
      components: {
        securitySchemes: {
          BearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'JWT token obtained from POST /auth/login',
          },
        },
      },
      tags: [
        { name: 'Health', description: 'Server health check' },
        { name: 'Auth', description: 'Authentication endpoints' },
        { name: 'Users', description: 'User management (JWT protected)' },
      ],
    },
  });

  await app.register(scalarApiReference, {
    routePrefix: '/docs',
    configuration: {
      title: 'Backend API Starter Kit',
      theme: 'purple',
      layout: 'modern',
      defaultHttpClient: {
        targetKey: 'node',
        clientKey: 'node-fetch',
      },
    },
  });
}
