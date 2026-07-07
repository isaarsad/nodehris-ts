import express, { ErrorRequestHandler, RequestHandler } from 'express';
import { Container } from '../container.js';

import departments from '../../Interfaces/http/api/departments/index.js';

import { ZodError } from 'zod';
import ClientError from '../../Commons/exceptions/ClientError.js';
import { translateDomainError } from '../../Commons/exceptions/DomainErrorTranslator.js';
import { logger } from '../logging/WinstonLogging.js';

export const server = async (container: Container) => {
  const app = express();

  app.set('trust proxy', 1);

  // Middleware for parsing JSON
  app.use(express.json());

  // Register routes
  app.use('/departments', departments(container));

  // 404 handler
  const notFoundHandler: RequestHandler = (req, res) => {
    res.status(404).json({
      status: 'fail',
      message: 'Route not found',
    });
  };
  app.use(notFoundHandler);

  // Global error handler
  const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
    // 400 Validation error handler
    if (error instanceof ZodError) {
      return res.status(400).json({
        status: 'fail',
        message: 'Validation failed',
        errors: error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }

    // Domain error translator
    const translatedError = translateDomainError(error);

    if (translatedError instanceof ClientError) {
      return res.status(translatedError.statusCode).json({
        status: 'fail',
        message: translatedError.message,
      });
    }

    logger.error('Unhandled Server Error', {
      message: error.message,
      stack: error.stack,
      path: req.path,
      method: req.method,
    });

    // internal server error
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
    });
  };
  app.use(errorHandler);

  return app;
};
