import { DepartmentModel } from '../src/Infrastructures/database/sequelize/models/DepartmentModel.js';
import { DepartmentPayload } from '../src/Domains/departments/entities/Department.js';

export const DepartmentTableTestHelper = {
  async cleanTable(): Promise<void> {
    await DepartmentModel.destroy({ truncate: true, cascade: true });
  },

  async seed(overrides: Partial<DepartmentPayload> = {}): Promise<DepartmentModel> {
    const defaultData = {
      id: crypto.randomUUID(),
      name: 'Default Department',
      code: 'DFT',
      parentDepartmentId: null,
      headEmployeeId: null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return await DepartmentModel.create({
      ...defaultData,
      ...overrides,
    });
  },

  async findById(id: string): Promise<DepartmentPayload | null> {
    return (await DepartmentModel.findByPk(id, { raw: true })) as DepartmentPayload;
  },

  async findAll(): Promise<DepartmentPayload[]> {
    return (await DepartmentModel.findAll({ raw: true })) as DepartmentPayload[];
  },
};
