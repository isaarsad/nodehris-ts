import { Department } from '../../../Domains/departments/entities/Department.js';

export interface DepartmentResponse {
  id: string;
  name: string;
  code: string;
  parentDepartmentId: string | null;
  headEmployeeId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export class DepartmentMapper {
  static toResponse(department: Department): DepartmentResponse {
    const { id, name, code, parentDepartmentId, headEmployeeId, isActive, createdAt, updatedAt } =
      department;
    return {
      id: id,
      name: name,
      code: code,
      parentDepartmentId: parentDepartmentId ?? null,
      headEmployeeId: headEmployeeId ?? null,
      isActive: isActive,
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
    };
  }
}
