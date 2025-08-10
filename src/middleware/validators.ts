import { NextFunction, Request, Response } from 'express';
import {
    AvailabilitySchema,
    CreatePropertySchema,
    UpdatePropertySchema,
} from '../validators/property.zod'; // Update import if needed
import { LoginUserSchema, RegisterUserSchema } from '../validators/user.zod';

// Property Validators
export const validateCreateProperty = (req: Request, res: Response, next: NextFunction) => {
  const result = CreatePropertySchema.safeParse(req.body);
  handleValidationResult(result, req, res, next);
};

export const validateUpdateProperty = (req: Request, res: Response, next: NextFunction) => {
  const result = UpdatePropertySchema.safeParse(req.body);
  handleValidationResult(result, req, res, next);
};

export const validateAvailability = (req: Request, res: Response, next: NextFunction) => {
  const result = AvailabilitySchema.safeParse(req.body);
  handleValidationResult(result, req, res, next);
};

// User Validators
export const validateRegister = (req: Request, res: Response, next: NextFunction) => {
  const result = RegisterUserSchema.safeParse(req.body);
  handleValidationResult(result, req, res, next);
};

export const validateLogin = (req: Request, res: Response, next: NextFunction) => {
  const result = LoginUserSchema.safeParse(req.body);
  handleValidationResult(result, req, res, next);
};

// Shared validation handler
function handleValidationResult(
  result: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!result.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: result.error.flatten()
    });
  }
  
  req.validatedData = result.data;
  next();
}