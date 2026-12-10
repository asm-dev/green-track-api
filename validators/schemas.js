import { z } from "zod";

const text = (max = 255) => z.string().trim().min(1).max(max);

export const createEventSchema = z.object({
  title: text(),
  description: z.string().max(255).optional(),
  location: text(),
  date: z.coerce.date(),
});

export const createReportSchema = z.object({
  description: text(),
  location: text(),
  status: z.enum(["active", "resolved"]).optional(),
});

export const updateReportSchema = createReportSchema
  .partial()
  .refine((b) => Object.keys(b).length > 0, "Se requiere al menos un campo");

export const signupSchema = z.object({
  eventId: text(),
  name: text(),
  email: z.string().trim().email(),
});

export const eventIdParam = z.object({ eventId: text() });
