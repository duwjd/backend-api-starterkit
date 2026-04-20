import type { FastifyRequest, FastifyReply } from 'fastify';

/** JWT authentication hook — attach to routes requiring auth */
export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  try {
    await request.jwtVerify();
  } catch {
    reply.status(401).send({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Missing or invalid authentication token',
    });
  }
}
