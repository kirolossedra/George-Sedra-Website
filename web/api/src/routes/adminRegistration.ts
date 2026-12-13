import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { ApiError } from '../errors';
import { ok, readJson } from '../http';
import type { AppEnv } from '../types';
import { expectObject, requiredEmail, requiredString, validationError } from '../validation/common';

export const adminRegistrationRoutes = new Hono<AppEnv>();

adminRegistrationRoutes.post('/register-admin', bodyLimit({ maxSize: 8192 }), async (c) => {
  if (c.env.ADMIN_REGISTRATION_ENABLED !== 'true') {
    throw new ApiError(404, 'NOT_FOUND', 'Admin registration is disabled.');
  }
  c.header('Cache-Control', 'no-store');
  const body = expectObject(await readJson(c));
  const name = requiredString(body, 'name', { max: 120 });
  const email = requiredEmail(body);
  const password = body.password;
  if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
    throw validationError('password', 'Password must be between 12 and 128 characters.');
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iterations = 100_000;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const digest = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256);
  const encode = (value: Uint8Array) => btoa(String.fromCharCode(...value));
  const hash = ['pbkdf2-sha256', iterations, encode(salt), encode(new Uint8Array(digest))].join('$');

  const result = await c.env.DB.prepare(
    'INSERT INTO admin_accounts (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(email) DO NOTHING',
  ).bind(id, name, email, hash, createdAt).run();
  if (result.meta.changes !== 1) {
    throw new ApiError(409, 'EMAIL_EXISTS', 'An account with that email already exists.');
  }
  return ok(c, { id, name, email, createdAt }, 201);
});
