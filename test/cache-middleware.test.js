import { test, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";

const store = new Map();
const redisMock = {
  get: async (k) => store.get(k) ?? null,
  setEx: async (k, ttl, v) => store.set(k, v),
  del: async (k) => store.delete(k),
};

mock.module("../config/redis.js", { defaultExport: redisMock });
const { cache, invalidateCache } = await import(
  "../middlewares/cache-middleware.js"
);

const makeRes = () => {
  const res = { body: undefined };
  res.json = (b) => {
    res.body = b;
  };
  return res;
};

beforeEach(() => store.clear());

test("cache hit returns the cached body without calling next", async () => {
  store.set("/k", JSON.stringify({ a: 1 }));
  const res = makeRes();
  let called = false;
  await cache("/k")({}, res, () => (called = true));
  assert.deepEqual(res.body, { a: 1 });
  assert.equal(called, false);
});

test("cache miss stores the response body", async () => {
  const res = makeRes();
  let called = false;
  await cache("/k")({}, res, () => (called = true));
  assert.equal(called, true);
  await res.json({ b: 2 });
  assert.equal(store.get("/k"), JSON.stringify({ b: 2 }));
  assert.deepEqual(res.body, { b: 2 });
});

test("invalidateCache removes the given keys", async () => {
  store.set("/a", "1");
  store.set("/b", "2");
  await invalidateCache(["/a"]);
  assert.equal(store.has("/a"), false);
  assert.equal(store.has("/b"), true);
});
