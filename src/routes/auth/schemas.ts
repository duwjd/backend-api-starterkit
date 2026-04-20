import { z } from 'zod';

export const registerBodySchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export const loginBodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;

export const registerJsonSchema = {
  type: 'object',
  required: ['name', 'email', 'password'],
  properties: {
    name: { type: 'string', minLength: 1, maxLength: 100, example: 'Jane Doe' },
    email: { type: 'string', format: 'email', example: 'jane@example.com' },
    password: {
      type: 'string',
      minLength: 8,
      maxLength: 128,
      example: 'securepassword123',
    },
  },
} as const;

export const loginJsonSchema = {
  type: 'object',
  required: ['email', 'password'],
  properties: {
    email: { type: 'string', format: 'email', example: 'jane@example.com' },
    password: { type: 'string', example: 'securepassword123' },
  },
} as const;
