import redisClient from "../config/redis.js";

const warn = (action, err) =>
  console.error(
    `Cache ${action} failed, continuing without cache:`,
    err.message,
  );

// Redis is an optimisation only: any failure falls through to the database.
export const cache =
  (key, ttl = 1800) =>
  async (req, res, next) => {
    try {
      const cached = await redisClient.get(key);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
    } catch (err) {
      warn("read", err);
    }

    res.sendResponse = res.json;
    res.json = async (body) => {
      try {
        await redisClient.setEx(key, ttl, JSON.stringify(body));
      } catch (err) {
        warn("write", err);
      }
      return res.sendResponse(body);
    };

    next();
  };

export const invalidateCache = async (keys = []) => {
  for (const key of keys) {
    try {
      await redisClient.del(key);
    } catch (err) {
      warn("invalidation", err);
    }
  }
};
