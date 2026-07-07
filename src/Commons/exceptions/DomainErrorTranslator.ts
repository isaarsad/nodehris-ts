import ClientError from './ClientError.js';
import DuplicateError from './DuplicateError.js';
import InvariantError from './InvariantError.js';
import NotFoundError from './NotFoundError.js';

type ErrorGenerator = () => ClientError;

const directories: Record<string, ErrorGenerator> = {
  // --- Department entity invariants (No DB checks needed)) ---
  'DEPARTMENT.NOT_CONTAIN_NEEDED_PROPERTY': () =>
    new InvariantError('Missing required department properties'),
  'DEPARTMENT.CANNOT_BE_ITS_OWN_PARENT': () =>
    new InvariantError('Department cannot be its own parent'),

  // --- CreateDepartmentUseCase business rules (Requires DB checks) ---
  'CREATE_DEPARTMENT.NAME_ALREADY_EXISTS': () =>
    new DuplicateError('Department name already exists'),
  'CREATE_DEPARTMENT.CODE_ALREADY_EXISTS': () =>
    new DuplicateError('Department code already exists'),
  'CREATE_DEPARTMENT.PARENT_DEPARTMENT_NOT_FOUND': () =>
    new NotFoundError('Parent department not found'),
};

export const translateDomainError = (error: Error): Error => {
  const errorGenerator = directories[error.message];
  return errorGenerator ? errorGenerator() : error;
};
