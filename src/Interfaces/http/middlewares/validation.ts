import { RequestHandler } from 'express';
import { ZodType } from 'zod';

export const validate = (schema: ZodType): RequestHandler => {
  return async (req, res, next) => {
    const validatedData = await schema.parseAsync(req.body);
    req.body = validatedData;
    next();
  };
};
