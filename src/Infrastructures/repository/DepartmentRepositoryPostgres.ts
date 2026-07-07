import { Department } from '../../Domains/departments/entities/Department.js';
import { DepartmentRepository } from '../../Domains/departments/DepartmentRepository.js';
import { DepartmentModel } from '../database/sequelize/models/DepartmentModel.js';
import { UniqueConstraintError } from 'sequelize';
import DuplicateError from '../../Commons/exceptions/DuplicateError.js';

export class DepartmentRepositoryPostgres implements DepartmentRepository {
  private toDomain(record: DepartmentModel): Department {
    return new Department({
      id: record.id,
      name: record.name,
      code: record.code,
      parentDepartmentId: record.parentDepartmentId,
      headEmployeeId: record.headEmployeeId,
      isActive: record.isActive,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  private toPersistence(department: Department) {
    return {
      id: department.id,
      name: department.name,
      code: department.code,
      parentDepartmentId: department.parentDepartmentId,
      headEmployeeId: department.headEmployeeId,
      isActive: department.isActive,
      createdAt: department.createdAt,
      updatedAt: department.updatedAt,
    };
  }

  async save(department: Department): Promise<Department> {
    try {
      const [record] = await DepartmentModel.upsert(this.toPersistence(department), {
        returning: true,
      });

      return this.toDomain(record);
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        const fields = Object.keys(error.fields ?? {})[0] || '';

        const errorMapping: Record<string, string> = {
          name: 'CREATE_DEPARTMENT.NAME_ALREADY_EXISTS',
          code: 'CREATE_DEPARTMENT.CODE_ALREADY_EXISTS',
        };

        const key = errorMapping[fields] || 'DEPARTMENT.DUPLICATE_ENTRY';

        throw new DuplicateError(key);
      }

      throw error;
    }
  }

  async findById(id: string): Promise<Department | null> {
    const record = await DepartmentModel.findByPk(id);
    return record ? this.toDomain(record) : null;
  }

  // unused
  async findByParentId(parentDepartmentId: string): Promise<Department[]> {
    const records = await DepartmentModel.findAll({ where: { parentDepartmentId } });
    return records.map((record) => this.toDomain(record));
  }

  async findActive(): Promise<Department[]> {
    const records = await DepartmentModel.findAll({
      where: { isActive: true },
      order: [['name', 'ASC']],
    });
    return records.map((record) => this.toDomain(record));
  }

  async findAll(): Promise<Department[]> {
    const records = await DepartmentModel.findAll({
      order: [
        ['isActive', 'DESC'],
        ['name', 'ASC'],
      ],
    });
    return records.map((record) => this.toDomain(record));
  }

  async existById(id: string): Promise<boolean> {
    const count = await DepartmentModel.count({ where: { id } });
    return count > 0;
  }

  async existByName(name: string): Promise<boolean> {
    const count = await DepartmentModel.count({ where: { name } });
    return count > 0;
  }

  async existByCode(code: string): Promise<boolean> {
    const count = await DepartmentModel.count({ where: { code } });
    return count > 0;
  }

  // unused
  async deactivate(id: string): Promise<void> {
    await DepartmentModel.update({ isActive: false }, { where: { id } });
  }
}
