import request from 'supertest';
import { server } from './server.js';
import { createContainer } from '../container.js';
import sequelize from '../database/sequelize/connection.js';
import type { Express } from 'express';

// ─── Setup ────────────────────────────────────────────────────────────────────

let app: Express;

beforeAll(async () => {
  const container = createContainer();
  app = await server(container);
});

afterAll(async () => {
  await sequelize.close();
});

// ─── 404 Handler ─────────────────────────────────────────────────────────────

describe('Server — 404 handler', () => {
  it('should respond 404 for an unregistered route', async () => {
    const response = await request(app).get('/nonexistent-route');

    expect(response.status).toBe(404);
    expect(response.body.status).toBe('fail');
    expect(response.body.message).toBe('Route not found');
  });

  it('should respond 404 for an unregistered method on a known base path', async () => {
    const response = await request(app).delete('/departments');

    expect(response.status).toBe(404);
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────

describe('Server — global error handler', () => {
  it('should respond 400 with structured errors on Zod validation failure', async () => {
    const response = await request(app).post('/departments').send({});

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      status: 'fail',
      message: 'Validation failed',
      errors: expect.any(Array),
    });
  });
});
