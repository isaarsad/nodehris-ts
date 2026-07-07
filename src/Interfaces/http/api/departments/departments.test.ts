import request from 'supertest';
import { server } from '../../../../Infrastructures/http/server.js';
import { createContainer } from '../../../../Infrastructures/container.js';
import { DepartmentTableTestHelper } from '../../../../../tests/DepartmentTableTestHelper.js';
import sequelize from '../../../../Infrastructures/database/sequelize/connection.js';
import type { Express } from 'express';

// ─── Setup ────────────────────────────────────────────────────────────────────

let app: Express;

beforeAll(async () => {
  const container = createContainer();
  app = await server(container);
});

beforeEach(async () => {
  await DepartmentTableTestHelper.cleanTable();
});

afterAll(async () => {
  await sequelize.close();
});

// ─── POST /departments ────────────────────────────────────────────────────────

describe('POST /departments', () => {
  it('should respond 201 and return the created department on valid payload', async () => {
    const payload = {
      name: 'Engineering',
      code: 'ENG',
      parentDepartmentId: null,
      headEmployeeId: null,
    };

    const response = await request(app).post('/departments').send(payload);

    expect(response.status).toBe(201);
    expect(response.body.status).toBe('success');
    expect(response.body.message).toBe('Department Engineering created');
    expect(response.body.data).toEqual({
      id: expect.any(String),
      name: 'Engineering',
      code: 'ENG',
      parentDepartmentId: null,
      headEmployeeId: null,
      isActive: true,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
    expect(response.body.data.id).toBeDefined();
  });

  it('should respond 201 and set optional fields to null when omitted from payload', async () => {
    const payload = {
      name: 'Engineering',
      code: 'ENG',
    };

    const response = await request(app).post('/departments').send(payload);

    expect(response.status).toBe(201);
    expect(response.body.status).toBe('success');
    expect(response.body.message).toBe('Department Engineering created');
    expect(response.body.data).toEqual({
      id: expect.any(String),
      name: 'Engineering',
      code: 'ENG',
      parentDepartmentId: null,
      headEmployeeId: null,
      isActive: true,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
  });

  it('should respond 400 when required fields are missing', async () => {
    const response = await request(app).post('/departments').send({});

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      status: 'fail',
      message: 'Validation failed',
      errors: [
        {
          path: 'name',
          message: 'Department name is required and must be a text string',
        },
        {
          path: 'code',
          message: 'Department code is required and must be a text string',
        },
      ],
    });
  });

  it('should respond 400 when name is missing', async () => {
    const response = await request(app).post('/departments').send({ code: 'ENG' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      status: 'fail',
      message: 'Validation failed',
      errors: [
        {
          path: 'name',
          message: 'Department name is required and must be a text string',
        },
      ],
    });
  });

  it('should respond 400 when code is missing', async () => {
    const response = await request(app).post('/departments').send({ name: 'Engineering' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      status: 'fail',
      message: 'Validation failed',
      errors: [
        {
          path: 'code',
          message: 'Department code is required and must be a text string',
        },
      ],
    });
  });

  it('should respond 400 when data type is invalid', async () => {
    const payload = {
      name: 12345,
      code: true,
    };

    const response = await request(app).post('/departments').send(payload);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      status: 'fail',
      message: 'Validation failed',
      errors: [
        {
          path: 'name',
          message: 'Department name is required and must be a text string',
        },
        {
          path: 'code',
          message: 'Department code is required and must be a text string',
        },
      ],
    });
  });

  it('should respond 400 when name exceeds 100 characters', async () => {
    const response = await request(app)
      .post('/departments')
      .send({ name: 'A'.repeat(101), code: 'ENG' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      status: 'fail',
      message: 'Validation failed',
      errors: [
        {
          path: 'name',
          message: 'Department name cannot exceed 100 characters',
        },
      ],
    });
  });

  it('should respond 400 when code is shorter than 2 characters', async () => {
    const response = await request(app)
      .post('/departments')
      .send({ name: 'Engineering', code: 'E' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      status: 'fail',
      message: 'Validation failed',
      errors: [
        {
          path: 'code',
          message: 'Department code must be at least 2 characters',
        },
      ],
    });
  });

  it('should respond 409 when department name already exists', async () => {
    await DepartmentTableTestHelper.seed({ name: 'Engineering', code: 'ENG' });

    const response = await request(app)
      .post('/departments')
      .send({ name: 'Engineering', code: 'XYZ' });

    console.log(response.body);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      status: 'fail',
      message: 'Department name already exists',
    });
  });

  it('should respond 409 when department code already exists', async () => {
    await DepartmentTableTestHelper.seed({ name: 'Engineering', code: 'ENG' });

    const response = await request(app)
      .post('/departments')
      .send({ name: 'New Department', code: 'ENG' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      status: 'fail',
      message: 'Department code already exists',
    });
  });
});

// ─── GET /departments/active ──────────────────────────────────────────────────

describe('GET /departments/active', () => {
  it('should respond 200 with only active departments sorted alphabetically', async () => {
    await DepartmentTableTestHelper.seed({ name: 'Marketing', code: 'MKT', isActive: true });
    await DepartmentTableTestHelper.seed({ name: 'Engineering', code: 'ENG', isActive: true });
    await DepartmentTableTestHelper.seed({ name: 'Legacy', code: 'LGC', isActive: false });

    const response = await request(app).get('/departments/active');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('success');
    expect(response.body.data).toEqual([
      {
        id: expect.any(String),
        name: 'Engineering',
        code: 'ENG',
        parentDepartmentId: null,
        headEmployeeId: null,
        isActive: true,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      },
      {
        id: expect.any(String),
        name: 'Marketing',
        code: 'MKT',
        parentDepartmentId: null,
        headEmployeeId: null,
        isActive: true,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      },
    ]);
  });

  it('should respond 200 with an empty array when no active departments exist', async () => {
    await DepartmentTableTestHelper.seed({ name: 'Legacy', code: 'LGC', isActive: false });

    const response = await request(app).get('/departments/active');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('success');
    expect(response.body.data).toEqual([]);
  });
});

// ─── GET /departments ─────────────────────────────────────────────────────────

describe('GET /departments', () => {
  it('should respond 200 with all departments sorted by isActive DESC and name ASC', async () => {
    await DepartmentTableTestHelper.seed({ name: 'Marketing', code: 'MKT', isActive: true });
    await DepartmentTableTestHelper.seed({ name: 'Legacy', code: 'LGC', isActive: false });
    await DepartmentTableTestHelper.seed({ name: 'Engineering', code: 'ENG', isActive: true });

    const response = await request(app).get('/departments');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('success');
    expect(response.body.data).toEqual([
      {
        id: expect.any(String),
        name: 'Engineering',
        code: 'ENG',
        parentDepartmentId: null,
        headEmployeeId: null,
        isActive: true,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      },
      {
        id: expect.any(String),
        name: 'Marketing',
        code: 'MKT',
        parentDepartmentId: null,
        headEmployeeId: null,
        isActive: true,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      },
      {
        id: expect.any(String),
        name: 'Legacy',
        code: 'LGC',
        parentDepartmentId: null,
        headEmployeeId: null,
        isActive: false,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      },
    ]);
  });

  it('should respond 200 with an empty array when no departments exist', async () => {
    const response = await request(app).get('/departments');

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([]);
  });
});
