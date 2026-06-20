import { Department } from './Department.js';

describe('Department entity', () => {
  const payload = {
    id: 'dept-001',
    name: 'Engineering',
    code: 'ENG',
    parentDepartmentId: 'dept-000',
    headEmployeeId: 'emp-001',
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-06-01'),
  };

  // === HAPPY PATH ===

  it('should create Department correctly with full payload', () => {
    const dept = new Department(payload);

    expect(dept.isActive).toEqual(true);
    expect(dept.createdAt).toEqual(new Date('2024-01-01'));
    expect(dept.updatedAt).toEqual(new Date('2024-06-01'));
  });

  it('should trim name and uppercase code', () => {
    const dept = new Department({ ...payload, name: '  Engineering  ', code: '  eng  ' });

    expect(dept.name).toEqual('Engineering');
    expect(dept.code).toEqual('ENG');
  });

  it('should default optional fields to null/true/undefined when omitted', () => {
    const dept = new Department({ id: 'dept-001', name: 'Engineering', code: 'ENG' });

    expect(dept.parentDepartmentId).toBeNull();
    expect(dept.headEmployeeId).toBeNull();
    expect(dept.isActive).toEqual(true);
    expect(dept.createdAt).toBeUndefined();
    expect(dept.updatedAt).toBeUndefined();
  });

  it('should accept explicit null for parentDepartmentId and headEmployeeId', () => {
    const dept = new Department({
      ...payload,
      parentDepartmentId: null,
      headEmployeeId: null,
    });

    expect(dept.parentDepartmentId).toBeNull();
    expect(dept.headEmployeeId).toBeNull();
  });

  it('should set isActive to false when explicitly passed false', () => {
    const dept = new Department({ ...payload, isActive: false });

    expect(dept.isActive).toEqual(false);
  });

  // === VALIDATION: id ===

  it('should throw when id is empty string', () => {
    expect(() => new Department({ ...payload, id: '' })).toThrow(
      'DEPARTMENT.ID_IS_REQUIRED_AND_MUST_BE_STRING',
    );
  });

  it('should throw when id is whitespace only', () => {
    expect(() => new Department({ ...payload, id: '   ' })).toThrow(
      'DEPARTMENT.ID_IS_REQUIRED_AND_MUST_BE_STRING',
    );
  });

  it('should throw when id is not a string', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(() => new Department({ ...payload, id: 123 as any })).toThrow(
      'DEPARTMENT.ID_IS_REQUIRED_AND_MUST_BE_STRING',
    );
  });

  // === VALIDATION: name ===

  it('should throw when name is empty string', () => {
    expect(() => new Department({ ...payload, name: '' })).toThrow(
      'DEPARTMENT.NAME_IS_REQUIRED_AND_MUST_BE_STRING',
    );
  });

  it('should throw when name is whitespace only', () => {
    expect(() => new Department({ ...payload, name: '   ' })).toThrow(
      'DEPARTMENT.NAME_IS_REQUIRED_AND_MUST_BE_STRING',
    );
  });

  it('should throw when name is not a string', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(() => new Department({ ...payload, name: 999 as any })).toThrow(
      'DEPARTMENT.NAME_IS_REQUIRED_AND_MUST_BE_STRING',
    );
  });

  it('should throw when name exceeds 100 characters', () => {
    expect(() => new Department({ ...payload, name: 'x'.repeat(101) })).toThrow(
      'DEPARTMENT.NAME_IS_TOO_LONG',
    );
  });

  // === VALIDATION: code ===

  it('should throw when code is empty string', () => {
    expect(() => new Department({ ...payload, code: '' })).toThrow(
      'DEPARTMENT.CODE_IS_REQUIRED_AND_MUST_BE_STRING',
    );
  });

  it('should throw when code is whitespace only', () => {
    expect(() => new Department({ ...payload, code: '   ' })).toThrow(
      'DEPARTMENT.CODE_IS_REQUIRED_AND_MUST_BE_STRING',
    );
  });

  it('should throw when code is not a string', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(() => new Department({ ...payload, code: 42 as any })).toThrow(
      'DEPARTMENT.CODE_IS_REQUIRED_AND_MUST_BE_STRING',
    );
  });

  it('should throw when trimmed code exceeds 10 characters', () => {
    expect(() => new Department({ ...payload, code: 'ABCDEFGHIJK' })).toThrow(
      'DEPARTMENT.CODE_IS_TOO_LONG',
    );
  });

  // === VALIDATION: parentDepartmentId ===

  it('should throw when parentDepartmentId is empty string', () => {
    expect(() => new Department({ ...payload, parentDepartmentId: '' })).toThrow(
      'DEPARTMENT.PARENT_ID_MUST_BE_STRING',
    );
  });

  it('should throw when parentDepartmentId is whitespace only', () => {
    expect(() => new Department({ ...payload, parentDepartmentId: '   ' })).toThrow(
      'DEPARTMENT.PARENT_ID_MUST_BE_STRING',
    );
  });

  it('should throw when parentDepartmentId is not a string', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(() => new Department({ ...payload, parentDepartmentId: 5 as any })).toThrow(
      'DEPARTMENT.PARENT_ID_MUST_BE_STRING',
    );
  });

  // === VALIDATION: headEmployeeId ===

  it('should throw when headEmployeeId is empty string', () => {
    expect(() => new Department({ ...payload, headEmployeeId: '' })).toThrow(
      'DEPARTMENT.HEAD_ID_MUST_BE_STRING',
    );
  });

  it('should throw when headEmployeeId is whitespace only', () => {
    expect(() => new Department({ ...payload, headEmployeeId: '   ' })).toThrow(
      'DEPARTMENT.HEAD_ID_MUST_BE_STRING',
    );
  });

  it('should throw when headEmployeeId is not a string', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(() => new Department({ ...payload, headEmployeeId: true as any })).toThrow(
      'DEPARTMENT.HEAD_ID_MUST_BE_STRING',
    );
  });

  // === VALIDATION: isActive ===

  it('should throw when isActive is not a boolean', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(() => new Department({ ...payload, isActive: 'yes' as any })).toThrow(
      'DEPARTMENT.IS_ACTIVE_MUST_BE_BOOLEAN',
    );
  });

  it('should throw when isActive is a number', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(() => new Department({ ...payload, isActive: 1 as any })).toThrow(
      'DEPARTMENT.IS_ACTIVE_MUST_BE_BOOLEAN',
    );
  });

  // === VALIDATION: createdAt ===

  it('should throw when createdAt is not a Date instance', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(() => new Department({ ...payload, createdAt: '2024-01-01' as any })).toThrow(
      'DEPARTMENT.CREATED_AT_MUST_BE_VALID_DATE',
    );
  });

  it('should throw when createdAt is an invalid Date', () => {
    expect(() => new Department({ ...payload, createdAt: new Date('invalid') })).toThrow(
      'DEPARTMENT.CREATED_AT_MUST_BE_VALID_DATE',
    );
  });

  // === VALIDATION: updatedAt ===

  it('should throw when updatedAt is not a Date instance', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(() => new Department({ ...payload, updatedAt: '2024-06-01' as any })).toThrow(
      'DEPARTMENT.UPDATED_AT_MUST_BE_VALID_DATE',
    );
  });

  it('should throw when updatedAt is an invalid Date', () => {
    expect(() => new Department({ ...payload, updatedAt: new Date('invalid') })).toThrow(
      'DEPARTMENT.UPDATED_AT_MUST_BE_VALID_DATE',
    );
  });

  // === VALIDATION: self-referencing parent ===

  it('should throw when id equals parentDepartmentId', () => {
    expect(() => new Department({ ...payload, parentDepartmentId: 'dept-001' })).toThrow(
      'DEPARTMENT.CANNOT_BE_ITS_OWN_PARENT',
    );
  });
});
