import dotenv from "dotenv";
import { createClient } from "redis";

dotenv.config();

const client = createClient({
  socket: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
  },
});

// Without a listener, connection errors would crash the process.
client.on("error", (err) => console.error("Redis error:", err.message));

export const connectRedis = () => client.connect();

export const disconnectRedis = async () => {
  if (client.isOpen) await client.quit();
};

export default client;
