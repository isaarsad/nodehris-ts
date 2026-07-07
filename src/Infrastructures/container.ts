import { randomUUID } from 'crypto';
import { DepartmentRepositoryPostgres } from './repository/DepartmentRepositoryPostgres.js';
import { CreateDepartmentUseCase } from '../Applications/departments/CreateDepartmentUseCase.js';
import { GetActiveDepartmentsUseCase } from '../Applications/departments/GetActiveDepartmentsUseCase.js';
import { GetDepartmentsUseCase } from '../Applications/departments/GetDepartmentsUseCase.js';

export function createContainer() {
  // ──── Infrastructure ─────────────────────────────────────────────
  const departmentRepository = new DepartmentRepositoryPostgres();
  const idGenerator = randomUUID;

  // ──── Department Use Case ────────────────────────────────────────
  const createDepartmentUseCase = new CreateDepartmentUseCase(departmentRepository, idGenerator);
  const getActiveDepartmentsUseCase = new GetActiveDepartmentsUseCase(departmentRepository);
  const getDepartmentsUseCase = new GetDepartmentsUseCase(departmentRepository);

  return {
    createDepartmentUseCase,
    getActiveDepartmentsUseCase,
    getDepartmentsUseCase,
  };
}

export type Container = ReturnType<typeof createContainer>;
