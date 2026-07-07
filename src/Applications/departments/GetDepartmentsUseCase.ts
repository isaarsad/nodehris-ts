import { Department } from '../../Domains/departments/entities/Department.js';
import { DepartmentRepository } from '../../Domains/departments/DepartmentRepository.js';

export class GetDepartmentsUseCase {
  constructor(private readonly departmentRepository: DepartmentRepository) {}

  async execute(): Promise<Department[]> {
    const departments = await this.departmentRepository.findAll();

    return departments.map((department) => new Department(department));
  }
}
