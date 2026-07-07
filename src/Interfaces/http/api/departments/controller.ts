import { RequestHandler } from 'express';
import { Container } from '../../../../Infrastructures/container.js';
import { DepartmentMapper } from '../../mappers/DepartmentMapper.js';

export class DepartmentsController {
  private container: Container;

  constructor(container: Container) {
    this.container = container;
  }

  postDepartmentController: RequestHandler = async (req, res) => {
    const { createDepartmentUseCase } = this.container;

    const department = await createDepartmentUseCase.execute(req.body);

    res.status(201).json({
      status: 'success',
      message: `Department ${department.name} created`,
      data: DepartmentMapper.toResponse(department),
    });
  };

  getActiveDepartsmentController: RequestHandler = async (req, res) => {
    const { getActiveDepartmentsUseCase } = this.container;

    const departments = await getActiveDepartmentsUseCase.execute();

    res.status(200).json({
      status: 'success',
      data: departments.map((dept) => DepartmentMapper.toResponse(dept)),
    });
  };

  getDepartmentsController: RequestHandler = async (req, res) => {
    const { getDepartmentsUseCase } = this.container;

    const departments = await getDepartmentsUseCase.execute();

    res.status(200).json({
      status: 'success',
      data: departments.map((dept) => DepartmentMapper.toResponse(dept)),
    });
  };
}
