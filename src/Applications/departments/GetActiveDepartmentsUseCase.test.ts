import { GetActiveDepartmentsUseCase } from './GetActiveDepartmentsUseCase.js';
import { DepartmentRepository } from '../../Domains/departments/DepartmentRepository.js';
import { Department } from '../../Domains/departments/entities/Department.js';

// ─── Mock helpers ─────────────────────────────────────────────────────────────

const mockDepartmentRepository = (): DepartmentRepository => ({
  save: vi.fn(),
  findById: vi.fn(),
  findByParentId: vi.fn(),
  findActive: vi.fn(),
  findAll: vi.fn(),
  existById: vi.fn(),
  existByName: vi.fn(),
  existByCode: vi.fn(),
  deactivate: vi.fn(),
});

const makeDepartment = (
  overrides: Partial<ConstructorParameters<typeof Department>[0]> = {},
): Department =>
  new Department({
    id: 'dept-001',
    name: 'Engineering',
    code: 'ENG',
    parentDepartmentId: null,
    headEmployeeId: null,
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-06-01'),
    ...overrides,
  });

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('GetActiveDepartmentsUseCase', () => {
  let departmentRepository: DepartmentRepository;
  let useCase: GetActiveDepartmentsUseCase;

  beforeEach(() => {
    departmentRepository = mockDepartmentRepository();
    useCase = new GetActiveDepartmentsUseCase(departmentRepository);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ── Happy path ───────────────────────────────────────────────────────────────

  describe('execute - happy path', () => {
    it('should call departmentRepository.findActive once with no arguments', async () => {
      vi.mocked(departmentRepository.findActive).mockResolvedValue([]);

      await useCase.execute();

      expect(departmentRepository.findActive).toHaveBeenCalledTimes(1);
      expect(departmentRepository.findActive).toHaveBeenCalled();
    });

    it('should return an empty array when there are no active departments', async () => {
      vi.mocked(departmentRepository.findActive).mockResolvedValue([]);

      const result = await useCase.execute();

      expect(result).toEqual([]);
    });

    it('should return a list of Department instances mapped from repository result', async () => {
      const departments = [
        makeDepartment({ id: 'dept-001', name: 'Engineering', code: 'ENG' }),
        makeDepartment({ id: 'dept-002', name: 'Human Resources', code: 'HR' }),
      ];
      vi.mocked(departmentRepository.findActive).mockResolvedValue(departments);

      const result = await useCase.execute();

      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(Department);
      expect(result[1]).toBeInstanceOf(Department);
      expect(result[0]?.id).toBe('dept-001');
      expect(result[1]?.id).toBe('dept-002');
    });

    it('should correctly map all Department fields', async () => {
      const department = makeDepartment({
        id: 'dept-001',
        name: '  Engineering  ',
        code: '  eng  ',
        parentDepartmentId: 'dept-000',
        headEmployeeId: 'emp-001',
        isActive: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-06-01'),
      });
      vi.mocked(departmentRepository.findActive).mockResolvedValue([department]);

      const result = await useCase.execute();

      expect(result).toHaveLength(1);
      const dept = result[0]!;
      expect(dept.id).toBe('dept-001');
      expect(dept.name).toBe('Engineering');
      expect(dept.code).toBe('ENG');
      expect(dept.parentDepartmentId).toBe('dept-000');
      expect(dept.headEmployeeId).toBe('emp-001');
      expect(dept.isActive).toBe(true);
      expect(dept.createdAt).toEqual(new Date('2024-01-01'));
      expect(dept.updatedAt).toEqual(new Date('2024-06-01'));
    });

    it('should preserve the order of departments returned by the repository', async () => {
      const departments = [
        makeDepartment({ id: 'dept-003', name: 'Finance', code: 'FIN' }),
        makeDepartment({ id: 'dept-001', name: 'Engineering', code: 'ENG' }),
        makeDepartment({ id: 'dept-002', name: 'Human Resources', code: 'HR' }),
      ];
      vi.mocked(departmentRepository.findActive).mockResolvedValue(departments);

      const result = await useCase.execute();

      expect(result.map((d) => d.id)).toEqual(['dept-003', 'dept-001', 'dept-002']);
    });
  });

  // ── Error propagation ────────────────────────────────────────────────────────

  describe('execute - repository error propagation', () => {
    it('should propagate errors thrown by departmentRepository.findActive', async () => {
      const dbError = new Error('DATABASE_CONNECTION_FAILED');
      vi.mocked(departmentRepository.findActive).mockRejectedValue(dbError);

      await expect(useCase.execute()).rejects.toThrow(dbError);
    });
  });
});
