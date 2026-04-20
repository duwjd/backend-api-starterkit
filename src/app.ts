import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { resolve } from 'path';
import { env } from './config/env.js';
import { corsPlugin } from './plugins/cors.js';
import { rateLimitPlugin } from './plugins/rate-limit.js';
import { swaggerPlugin } from './plugins/swagger.js';
import { authPlugin } from './plugins/auth.js';
import { registerRoutes } from './routes/index.js';

/** Build and return configured Fastify app */
export async function buildApp() {
  const app = Fastify({
    logger: {
      level: env.LOG_LEVEL,
      ...(env.NODE_ENV === 'development'
        ? {
            transport: {
              target: 'pino-pretty',
              options: { colorize: true, translateTime: 'HH:MM:ss Z' },
            },
          }
        : {}),
    },
    trustProxy: true,
    ajv: {
      customOptions: {
        strict: false,
        keywords: ['example'],
      },
    },
  });

  // Swagger must be registered before routes
  await app.register(swaggerPlugin);

  await app.register(corsPlugin);
  await app.register(rateLimitPlugin);
  await app.register(authPlugin);

  await app.register(fastifyStatic, {
    root: resolve(__dirname, '..', 'public'),
    prefix: '/',
    decorateReply: true,
    index: false,
  });

  app.get('/', async (_request, reply) => {
    return reply.sendFile('index.html');
  });

  await registerRoutes(app);

  return app;
}
