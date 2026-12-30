import { createAuthClient } from 'better-auth/client';

export const authClient = createAuthClient({
  baseURL: process.env.OPENORA_API_URL || 'http://localhost:3010',
});
