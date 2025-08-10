import { z } from 'zod';

// Common schemas
const emailSchema = z.string()
  .min(1, "Email is required")
  .email("Please provide a valid email address");


const roleSchema = z.enum(['admin', 'regular']).default('regular');

// Request schemas
export const RegisterUserSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
    role: roleSchema
}).strict();

export const LoginUserSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required") // Simpler validation for login
}).strict();

// Response schemas
export const UserResponseSchema = z.object({
  id: z.number(),
  email: emailSchema,
  role: roleSchema
});

export const AuthResponseSchema = z.object({
  token: z.string(),
  user: UserResponseSchema
});

export const ErrorResponseSchema = z.object({
  error: z.string(),
  details: z.string().optional()
});

// TypeScript types
export type RegisterUserInput = z.infer<typeof RegisterUserSchema>;
export type LoginUserInput = z.infer<typeof LoginUserSchema>;
export type UserResponse = z.infer<typeof UserResponseSchema>;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;