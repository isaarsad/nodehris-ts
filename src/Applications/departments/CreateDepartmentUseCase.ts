import { Department } from '../../Domains/departments/entities/Department.js';
import { DepartmentRepository } from '../../Domains/departments/DepartmentRepository.js';
import InvariantError from '../../Commons/exceptions/InvariantError.js';
import DuplicateError from '../../Commons/exceptions/DuplicateError.js';

export interface CreateDepartmentInput {
  name: string;
  code: string;
  parentDepartmentId?: string | null;
  headEmployeeId?: string | null;
}

export class CreateDepartmentUseCase {
  constructor(
    private readonly departmentRepository: DepartmentRepository,
    private readonly idGenerator: () => string,
  ) {}

  async execute(input: CreateDepartmentInput): Promise<Department> {
    const { name, code, parentDepartmentId, headEmployeeId } = input;

    const [isNameUsed, isCodeUsed] = await Promise.all([
      this.departmentRepository.existByName(name),
      this.departmentRepository.existByCode(code),
    ]);

    if (isNameUsed) {
      throw new DuplicateError('CREATE_DEPARTMENT.NAME_ALREADY_EXISTS');
    }

    if (isCodeUsed) {
      throw new DuplicateError('CREATE_DEPARTMENT.CODE_ALREADY_EXISTS');
    }

    if (parentDepartmentId) {
      const parentExists = await this.departmentRepository.findById(parentDepartmentId);
      if (!parentExists) {
        throw new InvariantError('CREATE_DEPARTMENT.PARENT_DEPARTMENT_NOT_FOUND');
      }
    }

    const department = Department.create({
      id: this.idGenerator(),
      name: name,
      code: code,
      parentDepartmentId: parentDepartmentId,
      headEmployeeId: headEmployeeId,
    });

    return this.departmentRepository.save(department);
  }
}
