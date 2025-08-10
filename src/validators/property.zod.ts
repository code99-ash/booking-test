import { z } from 'zod';

const isValidDate = (dateStr: string): boolean => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;
  const date = new Date(dateStr);
  return !isNaN(date.getTime());
};

// Base property schema
const PropertyBaseSchema = z.object({
  title: z.string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title too long"),
  description: z.string()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description too long"),
  pricePerNight: z.number()
    .positive("Price must be positive")
    .max(10000, "Price too high"),
  availableFrom: z.string()
    .refine(isValidDate, { message: "Invalid date format (YYYY-MM-DD)" }),
  availableTo: z.string()
    .refine(isValidDate, { message: "Invalid date format (YYYY-MM-DD)" })
});

// For creation (all fields required)
export const CreatePropertySchema = PropertyBaseSchema.superRefine((data, ctx) => {
  const from = new Date(data.availableFrom);
  const to = new Date(data.availableTo);
  if (to <= from) {
    ctx.addIssue({
      code: "custom",
      message: "End date must be after start date",
      path: ["availableTo"]
    });
  }
});

// For updates (range object approach)
export const UpdatePropertySchema = z.object({
  title: PropertyBaseSchema.shape.title.optional(),
  description: PropertyBaseSchema.shape.description.optional(),
  pricePerNight: PropertyBaseSchema.shape.pricePerNight.optional(),
  range: z.object({
    availableFrom: PropertyBaseSchema.shape.availableFrom,
    availableTo: PropertyBaseSchema.shape.availableTo
  }).superRefine((data, ctx) => {
    const from = new Date(data.availableFrom);
    const to = new Date(data.availableTo);
    if (to <= from) {
      ctx.addIssue({
        code: "custom",
        message: "End date must be after start date",
        path: ["availableTo"]
      });
    }
  }).optional()
}).partial()
.refine(data => Object.keys(data).length > 0, {
  message: "At least one field must be provided for update"
});

// For availability checks
export const AvailabilitySchema = z.object({
  startDate: z.string().refine(isValidDate),
  endDate: z.string().refine(isValidDate)
}).superRefine((data, ctx) => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  if (end <= start) {
    ctx.addIssue({
      code: "custom",
      message: "End date must be after start date",
      path: ["endDate"]
    });
  }
});

// TypeScript types
export type CreatePropertyInput = z.infer<typeof CreatePropertySchema>;
export type UpdatePropertyInput = z.infer<typeof UpdatePropertySchema>;
export type AvailabilityInput = z.infer<typeof AvailabilitySchema>;