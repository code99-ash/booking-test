import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

const availabilityParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, 'Property ID must be a number')
});

const availabilityQuerySchema = z.object({
  from: z.string(),
  to: z.string()
});

export const validateAvailability = (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate path parameter
    availabilityParamsSchema.parse(req.params);
    
    // Validate query parameters
    availabilityQuerySchema.parse(req.query);
    
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
      });
    }
    next(error);
  }
};