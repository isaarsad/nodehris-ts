import { DepartmentRepositoryPostgres } from './DepartmentRepositoryPostgres.js';
import { Department, DepartmentPayload } from '../../Domains/departments/entities/Department.js';
import { DepartmentTableTestHelper } from '../../../tests/DepartmentTableTestHelper.js';
import sequelize from '../database/sequelize/connection.js';
import crypto from 'crypto';
import DuplicateError from '../../Commons/exceptions/DuplicateError.js';

// ─── Setup ────────────────────────────────────────────────────────────────────

const repository = new DepartmentRepositoryPostgres();

beforeEach(async () => {
  await DepartmentTableTestHelper.cleanTable();
});

afterAll(async () => {
  await sequelize.close();
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeDepartment = (overrides: Partial<DepartmentPayload> = {}) =>
  new Department({
    id: crypto.randomUUID(),
    name: 'Engineering',
    code: 'ENG',
    parentDepartmentId: null,
    headEmployeeId: null,
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  });

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('DepartmentRepositoryPostgres — Integration', () => {
  // ── save ────────────────────────────────────────────────────────────────────

  describe('save', () => {
    it('should persist a new Department and return the saved entity', async () => {
      const department = makeDepartment();

      const result = await repository.save(department);

      expect(result).toStrictEqual(
        new Department({
          id: department.id,
          name: 'Engineering',
          code: 'ENG',
          isActive: true,
          parentDepartmentId: null,
          headEmployeeId: null,
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
      );

      const inDb = await DepartmentTableTestHelper.findById(department.id);
      expect(inDb).not.toBeNull();
      expect(inDb).toStrictEqual({
        id: department.id,
        name: 'Engineering',
        code: 'ENG',
        isActive: true,
        parentDepartmentId: null,
        headEmployeeId: null,
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      });
    });

    it('should update an existing Department when called with the same id (upsert)', async () => {
      const idEng = crypto.randomUUID();

      await DepartmentTableTestHelper.seed({ id: idEng, name: 'Engineering', code: 'ENG' });

      const updated = makeDepartment({ id: idEng, name: 'Engineering Updated', code: 'EUP' });
      const result = await repository.save(updated);

      expect(result.name).toBe('Engineering Updated');

      const inDb = await DepartmentTableTestHelper.findById(idEng);
      expect(inDb!.name).toBe('Engineering Updated');
      expect(inDb!.code).toBe('EUP');

      const totalInDb = await DepartmentTableTestHelper.findAll();
      expect(totalInDb.length).toBe(1);
    });

    it('should persist a Department with parentDepartmentId and headEmployeeId', async () => {
      const idCmp = crypto.randomUUID(); // Parent Department
      const idSub = crypto.randomUUID(); // Child Department
      const headEmployeeId = crypto.randomUUID();

      await DepartmentTableTestHelper.seed({ id: idCmp, name: 'Company', code: 'CMP' });

      const department = makeDepartment({
        id: idSub,
        name: 'Sub Division',
        code: 'SUB',
        parentDepartmentId: idCmp,
        headEmployeeId,
      });

      const result = await repository.save(department);

      expect(result.parentDepartmentId).toBe(idCmp);
      expect(result.headEmployeeId).toBe(headEmployeeId);

      const inDb = (await DepartmentTableTestHelper.findById(idSub))!;
      expect(inDb.name).toBe('Sub Division');
      expect(inDb.code).toBe('SUB');
      expect(inDb.parentDepartmentId).toBe(idCmp);
      expect(inDb.headEmployeeId).toBe(headEmployeeId);
    });

    it('should throw a Foreign Key constraint error when parentDepartmentId does not exist', async () => {
      const nonExistentParentId = crypto.randomUUID();

      const department = makeDepartment({
        parentDepartmentId: nonExistentParentId,
      });

      await expect(repository.save(department)).rejects.toThrow(/foreign key constraint/i);
    });

    it('should throw a DuplicateError with DEPARTMENT.NAME_ALREADY_EXISTS when name already exists', async () => {
      await DepartmentTableTestHelper.seed({
        id: crypto.randomUUID(),
        name: 'Human Resources',
        code: 'HRD',
      });

      const department = makeDepartment({
        id: crypto.randomUUID(),
        name: 'Human Resources',
        code: 'HRC',
      });

      await expect(repository.save(department)).rejects.toThrow(
        new DuplicateError('CREATE_DEPARTMENT.NAME_ALREADY_EXISTS'),
      );
    });

    it('should throw a DuplicateError with DEPARTMENT.CODE_ALREADY_EXISTS when code already exists', async () => {
      await DepartmentTableTestHelper.seed({
        id: crypto.randomUUID(),
        name: 'Finance',
        code: 'FIN',
      });

      const department = makeDepartment({
        id: crypto.randomUUID(),
        name: 'Financial Audit',
        code: 'FIN',
      });

      await expect(repository.save(department)).rejects.toThrow(
        new DuplicateError('CREATE_DEPARTMENT.CODE_ALREADY_EXISTS'),
      );
    });
  });

  // ── findById ────────────────────────────────────────────────────────────────

  describe('findById', () => {
    it('should return a Department domain entity when the record exists', async () => {
      const idEng = crypto.randomUUID();
      await DepartmentTableTestHelper.seed({ id: idEng, name: 'Engineering', code: 'ENG' });

      const result = await repository.findById(idEng);

      expect(result).toStrictEqual(
        new Department({
          id: idEng,
          name: 'Engineering',
          code: 'ENG',
          isActive: true,
          parentDepartmentId: null,
          headEmployeeId: null,
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
      );
    });

    it('should return null when no record with the given id exists', async () => {
      const nonexistentId = crypto.randomUUID();
      const result = await repository.findById(nonexistentId);

      expect(result).toBeNull();
    });

    it('should correctly map all fields from the DB row to the domain entity', async () => {
      const idFin = crypto.randomUUID();
      const headEmployeeId = crypto.randomUUID();

      await DepartmentTableTestHelper.seed({
        id: idFin,
        name: 'Finance',
        code: 'FIN',
        parentDepartmentId: null,
        headEmployeeId,
        isActive: false,
        createdAt: new Date('2023-06-15'),
        updatedAt: new Date('2024-03-01'),
      });

      const result = await repository.findById(idFin);

      expect(result).toStrictEqual(
        new Department({
          id: idFin,
          name: 'Finance',
          code: 'FIN',
          parentDepartmentId: null,
          headEmployeeId: headEmployeeId,
          isActive: false,
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
      );
    });
  });

  // ── findByParentId ──────────────────────────────────────────────────────────

  describe('findByParentId', () => {
    it('should return all child departments for a given parentDepartmentId', async () => {
      const idCmp = crypto.randomUUID(); // Parent Department
      const idEng = crypto.randomUUID(); // Child Department 1
      const idMkt = crypto.randomUUID(); // Child Department 2

      await DepartmentTableTestHelper.seed({ id: idCmp, name: 'Company', code: 'CMP' });
      await DepartmentTableTestHelper.seed({
        id: idEng,
        name: 'Engineering',
        code: 'ENG',
        parentDepartmentId: idCmp,
      });
      await DepartmentTableTestHelper.seed({
        id: idMkt,
        name: 'Marketing',
        code: 'MKT',
        parentDepartmentId: idCmp,
      });

      const result = await repository.findByParentId(idCmp);

      expect(result).toHaveLength(2);
      expect(result).toStrictEqual([
        new Department({
          id: idEng,
          name: 'Engineering',
          code: 'ENG',
          parentDepartmentId: idCmp,
          headEmployeeId: null,
          isActive: true,
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
        new Department({
          id: idMkt,
          name: 'Marketing',
          code: 'MKT',
          parentDepartmentId: idCmp,
          headEmployeeId: null,
          isActive: true,
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
      ]);
    });

    it('should return an empty array when no children exist for the given parentDepartmentId', async () => {
      const idCmp = crypto.randomUUID(); // Parent Department
      await DepartmentTableTestHelper.seed({ id: idCmp, name: 'Company', code: 'CMP' });

      const result = await repository.findByParentId(idCmp);

      expect(result).toEqual([]);
    });

    it('should not include departments with a different parentDepartmentId', async () => {
      const idGra = crypto.randomUUID(); // Parent Department 1
      const idGrb = crypto.randomUUID(); // Parent Department 2
      const idEng = crypto.randomUUID(); // Child Department

      await DepartmentTableTestHelper.seed({ id: idGra, name: 'Group A', code: 'GRA' });
      await DepartmentTableTestHelper.seed({ id: idGrb, name: 'Group B', code: 'GRB' });
      await DepartmentTableTestHelper.seed({
        id: idEng,
        name: 'Engineering',
        code: 'ENG',
        parentDepartmentId: idGra,
      });

      const result = await repository.findByParentId(idGrb);

      expect(result).toEqual([]);
    });
  });

  // ── findActive ──────────────────────────────────────────────────────────────

  describe('findActive', () => {
    it('should return only active departments sorted alphabetically by name', async () => {
      const idEng = crypto.randomUUID();
      const idMkt = crypto.randomUUID();
      const idFin = crypto.randomUUID();
      const inactiveDeptId = crypto.randomUUID();

      await DepartmentTableTestHelper.seed({
        id: idEng,
        name: 'Engineering',
        code: 'ENG',
        isActive: true,
      });
      await DepartmentTableTestHelper.seed({
        id: idMkt,
        name: 'Marketing',
        code: 'MKT',
        isActive: true,
      });
      await DepartmentTableTestHelper.seed({
        id: idFin,
        name: 'Finance',
        code: 'FIN',
        isActive: true,
      });
      await DepartmentTableTestHelper.seed({
        id: inactiveDeptId,
        name: 'Legacy',
        code: 'LGC',
        isActive: false,
      });

      const result = await repository.findActive();

      expect(result).toStrictEqual([
        new Department({
          id: idEng,
          name: 'Engineering',
          code: 'ENG',
          isActive: true,
          parentDepartmentId: null,
          headEmployeeId: null,
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
        new Department({
          id: idFin,
          name: 'Finance',
          code: 'FIN',
          isActive: true,
          parentDepartmentId: null,
          headEmployeeId: null,
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
        new Department({
          id: idMkt,
          name: 'Marketing',
          code: 'MKT',
          isActive: true,
          parentDepartmentId: null,
          headEmployeeId: null,
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
      ]);
    });

    it('should return an empty array when there are no active departments', async () => {
      const inactiveDeptId = crypto.randomUUID();

      await DepartmentTableTestHelper.seed({
        id: inactiveDeptId,
        name: 'Legacy',
        code: 'LGC',
        isActive: false,
      });

      const result = await repository.findActive();

      expect(result).toEqual([]);
    });

    it('should return an empty array when the table is empty', async () => {
      const result = await repository.findActive();

      expect(result).toEqual([]);
    });
  });

  // ── findAll ─────────────────────────────────────────────────────────────────

  describe('findAll', () => {
    it('should return all departments sorted by isActive (DESC) and name (ASC)', async () => {
      const idEng = crypto.randomUUID();
      const idLgc = crypto.randomUUID();
      const idDev = crypto.randomUUID();

      await DepartmentTableTestHelper.seed({
        id: idEng,
        name: 'Engineering',
        code: 'ENG',
        isActive: true,
      });
      await DepartmentTableTestHelper.seed({
        id: idLgc,
        name: 'Legacy',
        code: 'LGC',
        isActive: false,
      });
      await DepartmentTableTestHelper.seed({
        id: idDev,
        name: 'Development',
        code: 'DEV',
        isActive: true,
      });

      const result = await repository.findAll();

      expect(result).toStrictEqual([
        new Department({
          id: idDev,
          name: 'Development',
          code: 'DEV',
          isActive: true,
          parentDepartmentId: null,
          headEmployeeId: null,
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
        new Department({
          id: idEng,
          name: 'Engineering',
          code: 'ENG',
          isActive: true,
          parentDepartmentId: null,
          headEmployeeId: null,
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
        new Department({
          id: idLgc,
          name: 'Legacy',
          code: 'LGC',
          isActive: false,
          parentDepartmentId: null,
          headEmployeeId: null,
          createdAt: expect.any(Date),
          updatedAt: expect.any(Date),
        }),
      ]);
    });

    it('should return an empty array when the table is empty', async () => {
      const result = await repository.findAll();

      expect(result).toEqual([]);
    });
  });

  // ── existById ───────────────────────────────────────────────────────────────

  describe('existById', () => {
    it('should return true when a department with the given id exists', async () => {
      const idDept = crypto.randomUUID();
      await DepartmentTableTestHelper.seed({ id: idDept });

      const result = await repository.existById(idDept);

      expect(result).toBe(true);
    });

    it('should return false when no department with the given id exists', async () => {
      const result = await repository.existById(crypto.randomUUID());

      expect(result).toBe(false);
    });
  });

  // ── existByName ─────────────────────────────────────────────────────────────

  describe('existByName', () => {
    it('should return true when a department with the given name exists', async () => {
      await DepartmentTableTestHelper.seed({ name: 'Engineering' });

      const result = await repository.existByName('Engineering');

      expect(result).toBe(true);
    });

    it('should return false when no department with the given name exists', async () => {
      const result = await repository.existByName('Nonexistent Department');

      expect(result).toBe(false);
    });

    it('should be case-insensitive and match regardless of casing', async () => {
      await DepartmentTableTestHelper.seed({ name: 'Engineering' });

      const result = await repository.existByName('engineering');

      expect(result).toBe(true);
    });
  });

  // ── existByCode ─────────────────────────────────────────────────────────────

  describe('existByCode', () => {
    it('should return true when a department with the given code exists', async () => {
      await DepartmentTableTestHelper.seed({ code: 'ENG' });

      const result = await repository.existByCode('ENG');

      expect(result).toBe(true);
    });

    it('should return false when no department with the given code exists', async () => {
      const result = await repository.existByCode('XYZ');

      expect(result).toBe(false);
    });

    it('should return false for a partial code match', async () => {
      await DepartmentTableTestHelper.seed({ code: 'ENG' });

      const result = await repository.existByCode('EN');

      expect(result).toBe(false);
    });
  });

  // ── deactivate ──────────────────────────────────────────────────────────────

  describe('deactivate', () => {
    it('should set isActive to false for the given department id', async () => {
      const idDept = crypto.randomUUID();
      await DepartmentTableTestHelper.seed({ id: idDept, isActive: true });

      await repository.deactivate(idDept);

      const inDb = await DepartmentTableTestHelper.findById(idDept);
      expect(inDb!.isActive).toBe(false);
    });

    it('should not affect other departments when deactivating one', async () => {
      const idEng = crypto.randomUUID();
      const idMkt = crypto.randomUUID();

      await DepartmentTableTestHelper.seed({
        id: idEng,
        name: 'Engineering',
        code: 'ENG',
        isActive: true,
      });
      await DepartmentTableTestHelper.seed({
        id: idMkt,
        name: 'Marketing',
        code: 'MKT',
        isActive: true,
      });

      await repository.deactivate(idEng);

      const other = await DepartmentTableTestHelper.findById(idMkt);
      expect(other!.isActive).toBe(true);
    });

    it('should resolve without error when id does not exist (no-op update)', async () => {
      const idDept = crypto.randomUUID();
      await expect(repository.deactivate(idDept)).resolves.toBeUndefined();
    });
  });
});
