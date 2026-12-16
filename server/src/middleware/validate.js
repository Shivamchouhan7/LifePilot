import { z } from 'zod';
import { AppError } from '../utils/AppError.js';

const emptyObject = z.strictObject({});

export function validate(schemas = {}) {
  const requestSchemas = {
    body: schemas.body ?? emptyObject,
    query: schemas.query ?? emptyObject,
    params: schemas.params ?? emptyObject
  };

  return (req, _res, next) => {
    const validated = {};
    for (const [source, schema] of Object.entries(requestSchemas)) {
      const input = source === 'query' ? req.sanitizedQuery ?? req.query : req[source];
      const result = schema.safeParse(input ?? {});
      if (!result.success) {
        const details = result.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message
        }));
        return next(new AppError(400, 'VALIDATION_ERROR', 'Request validation failed.', details));
      }
      validated[source] = result.data;
    }

    req.validated = validated;
    next();
  };
}
