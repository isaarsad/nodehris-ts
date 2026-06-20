export interface DepartmentPayload {
  id: string;
  name: string;
  code: string;
  parentDepartmentId?: string | null;
  headEmployeeId?: string | null;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Department {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly parentDepartmentId: string | null;
  readonly headEmployeeId: string | null;
  readonly isActive: boolean;
  readonly createdAt?: Date;
  readonly updatedAt?: Date;

  constructor(payload: DepartmentPayload) {
    this.verifyPayload(payload);

    const { id, name, code, parentDepartmentId, headEmployeeId, isActive, createdAt, updatedAt } =
      payload;

    this.id = id;
    this.name = name.trim();
    this.code = code.trim().toUpperCase();
    this.parentDepartmentId = parentDepartmentId || null;
    this.headEmployeeId = headEmployeeId || null;
    this.isActive = isActive ?? true;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  private verifyPayload(payload: DepartmentPayload) {
    const { id, name, code, parentDepartmentId, headEmployeeId, isActive, createdAt, updatedAt } =
      payload;

    if (!id || typeof id !== 'string' || id.trim() === '') {
      throw new Error('DEPARTMENT.ID_IS_REQUIRED_AND_MUST_BE_STRING');
    }

    if (!name || typeof name !== 'string' || name.trim() === '') {
      throw new Error('DEPARTMENT.NAME_IS_REQUIRED_AND_MUST_BE_STRING');
    }

    if (!code || typeof code !== 'string' || code.trim() === '') {
      throw new Error('DEPARTMENT.CODE_IS_REQUIRED_AND_MUST_BE_STRING');
    }

    if (parentDepartmentId !== undefined && parentDepartmentId !== null) {
      if (typeof parentDepartmentId !== 'string' || parentDepartmentId.trim() === '') {
        throw new Error('DEPARTMENT.PARENT_ID_MUST_BE_STRING');
      }
    }

    if (headEmployeeId !== undefined && headEmployeeId !== null) {
      if (typeof headEmployeeId !== 'string' || headEmployeeId.trim() === '') {
        throw new Error('DEPARTMENT.HEAD_ID_MUST_BE_STRING');
      }
    }

    if (isActive !== undefined && typeof isActive !== 'boolean') {
      throw new Error('DEPARTMENT.IS_ACTIVE_MUST_BE_BOOLEAN');
    }

    if (createdAt !== undefined) {
      if (!(createdAt instanceof Date) || isNaN(createdAt.getTime())) {
        throw new Error('DEPARTMENT.CREATED_AT_MUST_BE_VALID_DATE');
      }
    }

    if (updatedAt !== undefined) {
      if (!(updatedAt instanceof Date) || isNaN(updatedAt.getTime())) {
        throw new Error('DEPARTMENT.UPDATED_AT_MUST_BE_VALID_DATE');
      }
    }

    if (name.length > 100) {
      throw new Error('DEPARTMENT.NAME_IS_TOO_LONG');
    }

    if (code.trim().length > 10) {
      throw new Error('DEPARTMENT.CODE_IS_TOO_LONG');
    }

    if (id === parentDepartmentId) {
      throw new Error('DEPARTMENT.CANNOT_BE_ITS_OWN_PARENT');
    }
  }
}
