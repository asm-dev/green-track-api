import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { errorHandler, notFound } from "./middlewares/error-middleware.js";
import eventRoutes from "./routes/event-routes.js";
import reportRoutes from "./routes/report-routes.js";
import volunteerRoutes from "./routes/volunteer-routes.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim())
      : "*",
  }),
);

// Registered before the rate limiter so probes are never throttled.
app.get("/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.use(
  rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
    limit: Number(process.env.RATE_LIMIT_MAX) || 100,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  }),
);

app.use(express.json());

app.use("/reports", reportRoutes);
app.use("/volunteers", volunteerRoutes);
app.use("/events", eventRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
