import express from "express";
import "./config/mongo.js";
import "./models/report-model.js";
import { errorHandler, notFound } from "./middlewares/error-middleware.js";
import eventRoutes from "./routes/event-routes.js";
import reportRoutes from "./routes/report-routes.js";
import volunteerRoutes from "./routes/volunteer-routes.js";

const app = express();
app.use(express.json());

app.use("/reports", reportRoutes);
app.use("/volunteers", volunteerRoutes);
app.use("/events", eventRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
