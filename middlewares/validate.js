import { z } from "zod";

export const validate =
  (schemas) =>
  (req, res, next) => {
    for (const part of ["params", "body"]) {
      if (!schemas[part]) continue;
      const result = schemas[part].safeParse(req[part]);
      if (!result.success) {
        return res.status(400).json({
          error: "Los datos no son válidos",
          details: result.error.issues.map((i) => ({
            field: i.path.join("."),
            message: i.message,
          })),
        });
      }
      Object.defineProperty(req, part, { value: result.data, writable: true });
    }
    next();
  };

export const idParam = z.object({ id: z.coerce.number().int().positive() });
