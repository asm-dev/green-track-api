export const notFound = (req, res) => {
  res.status(404).json({ error: "Recurso no encontrado" });
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "JSON no válido" });
  }
  if (
    err.name === "SequelizeValidationError" ||
    err.name === "ValidationError"
  ) {
    return res
      .status(400)
      .json({ error: "Los datos no son válidos", details: err.message });
  }

  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
};
