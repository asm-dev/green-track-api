import { test } from "node:test";
import assert from "node:assert/strict";
import { shutdown } from "../lib/shutdown.js";

const quiet = { error: () => {} };

test("closes the server and every connection", async () => {
  const closed = [];
  const server = { close: (cb) => (closed.push("http"), cb()) };
  const ok = await shutdown({
    server,
    log: quiet,
    closers: {
      postgres: async () => closed.push("pg"),
      mongo: async () => closed.push("mongo"),
      redis: async () => closed.push("redis"),
    },
  });
  assert.equal(ok, true);
  assert.deepEqual(closed, ["http", "pg", "mongo", "redis"]);
});

test("keeps closing the rest when one closer fails", async () => {
  const closed = [];
  const ok = await shutdown({
    log: quiet,
    closers: {
      postgres: async () => {
        throw new Error("boom");
      },
      redis: async () => closed.push("redis"),
    },
  });
  assert.equal(ok, false);
  assert.deepEqual(closed, ["redis"]);
});
