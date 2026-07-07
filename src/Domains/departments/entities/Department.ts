export interface DepartmentPayload {
  id: string;
  name: string;
  code: string;
  parentDepartmentId: string | null;
  headEmployeeId: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Department {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly parentDepartmentId: string | null;
  readonly headEmployeeId: string | null;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(payload: DepartmentPayload) {
    this.verifyPayload(payload);

    const { id, name, code, parentDepartmentId, headEmployeeId, isActive, createdAt, updatedAt } =
      payload;

    this.id = id;
    this.name = name.trim();
    this.code = code.trim().toUpperCase();
    this.parentDepartmentId = parentDepartmentId ?? null;
    this.headEmployeeId = headEmployeeId ?? null;
    this.isActive = isActive ?? true;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(props: {
    id: string;
    name: string;
    code: string;
    parentDepartmentId?: string | null;
    headEmployeeId?: string | null;
  }): Department {
    return new Department({
      id: props.id,
      name: props.name,
      code: props.code,
      parentDepartmentId: props.parentDepartmentId ?? null,
      headEmployeeId: props.headEmployeeId ?? null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  private verifyPayload(payload: DepartmentPayload) {
    const { id, name, code, parentDepartmentId } = payload;

    if (!id?.trim() || !name?.trim() || !code?.trim()) {
      throw new Error('DEPARTMENT.NOT_CONTAIN_NEEDED_PROPERTY');
    }

    if (id === parentDepartmentId) {
      throw new Error('DEPARTMENT.CANNOT_BE_ITS_OWN_PARENT');
    }
  }
}
