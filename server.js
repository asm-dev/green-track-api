import dotenv from "dotenv";
import app from "./app.js";
import sequelize from "./config/db.js";
import { connectMongo, disconnectMongo } from "./config/mongo.js";
import { connectRedis, disconnectRedis } from "./config/redis.js";
import { shutdown } from "./lib/shutdown.js";
import "./models/event-model.js";
import "./models/report-model.js";

dotenv.config();

const PORT = process.env.PORT || 3000;
const SHUTDOWN_TIMEOUT_MS = 10_000;

try {
  await sequelize.sync();
  await connectMongo();
  // The cache is optional: the API keeps working (uncached) without Redis.
  connectRedis().catch((err) =>
    console.error("Redis no disponible, continuando sin caché:", err.message),
  );

  const server = app.listen(PORT, () => {
    console.log(`Servidor inicializado en el puerto: ${PORT}`);
  });

  let closing = false;
  const onSignal = async (signal) => {
    if (closing) return;
    closing = true;
    console.log(`${signal} recibido, cerrando conexiones...`);
    setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
    const ok = await shutdown({
      server,
      closers: {
        postgres: () => sequelize.close(),
        mongo: disconnectMongo,
        redis: disconnectRedis,
      },
    });
    process.exit(ok ? 0 : 1);
  };
  process.on("SIGINT", onSignal);
  process.on("SIGTERM", onSignal);
} catch (error) {
  console.error("No se ha podido iniciar el servidor. Error:", error);
  process.exit(1);
}
