import fastifyJwt from '@fastify/jwt';
import fp from 'fastify-plugin';
import type { FastifyInstance } from 'fastify';
import { env } from '../config/env.js';

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: {
      sub: string;
      email: string;
    };
    user: {
      sub: string;
      email: string;
    };
  }
}

/** JWT plugin — fp-wrapped so app.jwt is accessible from all sibling scopes */
export const authPlugin = fp(
  async function (app: FastifyInstance): Promise<void> {
    await app.register(fastifyJwt, {
      secret: env.JWT_SECRET,
      sign: {
        expiresIn: env.JWT_EXPIRES_IN,
      },
    });
  },
  { name: 'auth-plugin' },
);
