import { ApiError } from '../utils/ApiError.js';

/**
 * Validates req[source] against a zod schema.
 * Parsed (coerced, trimmed, defaulted) values are stored on req.validated[source],
 * because Express 5 makes req.query read-only.
 */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || source,
      message: issue.message,
    }));
    return next(ApiError.badRequest('Validation failed', details));
  }
  req.validated = { ...req.validated, [source]: result.data };
  return next();
};
