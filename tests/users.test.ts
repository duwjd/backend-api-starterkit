import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app.js';

let app: FastifyInstance;
let token: string;
let userId: string;

beforeAll(async () => {
  app = await buildApp();
  await app.ready();

  const reg = await app.inject({
    method: 'POST',
    url: '/auth/register',
    payload: { name: 'User Test', email: 'usertest@example.com', password: 'password123' },
  });
  userId = reg.json().id;

  const login = await app.inject({
    method: 'POST',
    url: '/auth/login',
    payload: { email: 'usertest@example.com', password: 'password123' },
  });
  token = login.json().token;
});

afterAll(async () => {
  await app.close();
});

describe('GET /users', () => {
  it('returns 401 without token', async () => {
    const res = await app.inject({ method: 'GET', url: '/users' });
    expect(res.statusCode).toBe(401);
  });

  it('returns user list with valid token', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/users',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.json())).toBe(true);
  });
});

describe('GET /users/:id', () => {
  it('returns user by id', async () => {
    const res = await app.inject({
      method: 'GET',
      url: `/users/${userId}`,
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().id).toBe(userId);
    expect(res.json().passwordHash).toBeUndefined();
  });

  it('returns 404 for unknown id', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/users/00000000-0000-0000-0000-000000000000',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(404);
  });
});

describe('PATCH /users/:id', () => {
  it('updates own profile', async () => {
    const res = await app.inject({
      method: 'PATCH',
      url: `/users/${userId}`,
      headers: { authorization: `Bearer ${token}` },
      payload: { name: 'Updated Name' },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().name).toBe('Updated Name');
  });

  it('returns 403 when updating another user', async () => {
    const res = await app.inject({
      method: 'PATCH',
      url: '/users/00000000-0000-0000-0000-000000000000',
      headers: { authorization: `Bearer ${token}` },
      payload: { name: 'Hacker' },
    });
    expect(res.statusCode).toBe(403);
  });
});

describe('DELETE /users/:id', () => {
  it('returns 403 when deleting another user', async () => {
    const res = await app.inject({
      method: 'DELETE',
      url: '/users/00000000-0000-0000-0000-000000000000',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(403);
  });

  it('deletes own account and returns 204', async () => {
    const res = await app.inject({
      method: 'DELETE',
      url: `/users/${userId}`,
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(204);
  });
});
