import { Container } from '../../../../Infrastructures/container.js';
import { DepartmentsController } from './controller.js';
import { createDepartmentsRoutes } from './routes.js';

export default (container: Container) => {
  const departmentsController = new DepartmentsController(container);

  return createDepartmentsRoutes(departmentsController);
};
