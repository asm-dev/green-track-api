import { test, mock } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

process.env.RATE_LIMIT_MAX = "3";
process.env.CORS_ORIGIN = "https://allowed.example";

mock.module("../config/redis.js", {
  defaultExport: {
    get: async () => null,
    setEx: async () => {},
    del: async () => {},
  },
});
mock.module("../models/event-model.js", {
  defaultExport: { findAll: async () => [] },
});
mock.module("../models/report-model.js", { defaultExport: {} });
mock.module("../models/volunteer-signup-model.js", { defaultExport: {} });

const { default: app } = await import("../app.js");

test("/health returns ok and is never rate limited", async () => {
  for (let i = 0; i < 6; i++) {
    const res = await request(app).get("/health").expect(200);
    assert.equal(res.body.status, "ok");
  }
});

test("helmet security headers are set", async () => {
  const res = await request(app).get("/health");
  assert.equal(res.headers["x-content-type-options"], "nosniff");
  assert.equal(res.headers["x-powered-by"], undefined);
});

test("CORS only allows configured origins", async () => {
  const ok = await request(app)
    .get("/health")
    .set("Origin", "https://allowed.example");
  assert.equal(
    ok.headers["access-control-allow-origin"],
    "https://allowed.example",
  );
  const bad = await request(app)
    .get("/health")
    .set("Origin", "https://evil.example");
  assert.equal(bad.headers["access-control-allow-origin"], undefined);
});

test("rate limiter returns 429 after the limit", async () => {
  const statuses = [];
  for (let i = 0; i < 5; i++) {
    statuses.push((await request(app).get("/events/upcoming")).status);
  }
  assert.deepEqual(statuses, [200, 200, 200, 429, 429]);
});
