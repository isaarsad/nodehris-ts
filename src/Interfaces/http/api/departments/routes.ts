import { Router } from 'express';
import { DepartmentsController } from './controller.js';
import { validate } from '../../middlewares/validation.js';
import { createDepartmentSchema } from '../../schema/departments/schema.js';

export const createDepartmentsRoutes = (controller: DepartmentsController) => {
  const router = Router();

  router.post('/', validate(createDepartmentSchema), controller.postDepartmentController);
  router.get('/active', controller.getActiveDepartsmentController);
  router.get('/', controller.getDepartmentsController);

  return router;
};
