import { test } from "node:test";
import assert from "node:assert/strict";
import { validate, idParam } from "../middlewares/validate.js";
import { errorHandler, notFound } from "../middlewares/error-middleware.js";
import {
  createEventSchema,
  updateReportSchema,
  signupSchema,
} from "../validators/schemas.js";

const makeRes = () => {
  const res = { statusCode: 200, body: undefined };
  res.status = (c) => ((res.statusCode = c), res);
  res.json = (b) => ((res.body = b), res);
  return res;
};

test("validate rejects invalid body with 400 and field details", () => {
  const res = makeRes();
  let next = false;
  validate({ body: signupSchema })(
    { body: { eventId: "1", name: "Ana", email: "nope" } },
    res,
    () => (next = true),
  );
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.details[0].field, "email");
  assert.equal(next, false);
});

test("validate strips unknown fields and coerces values", () => {
  const req = {
    body: { title: "T", location: "L", date: "2030-01-01", isAdmin: true },
  };
  let next = false;
  validate({ body: createEventSchema })(req, makeRes(), () => (next = true));
  assert.equal(next, true);
  assert.ok(req.body.date instanceof Date);
  assert.equal("isAdmin" in req.body, false);
});

test("validate rejects non-numeric id and empty update", () => {
  const res = makeRes();
  validate({ params: idParam })({ params: { id: "abc" } }, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.equal(updateReportSchema.safeParse({}).success, false);
});

test("errorHandler maps errors to JSON responses", () => {
  const log = console.error;
  console.error = () => {};
  const r1 = makeRes();
  errorHandler(new Error("boom"), {}, r1, () => {});
  const r2 = makeRes();
  errorHandler({ type: "entity.parse.failed" }, {}, r2, () => {});
  const r3 = makeRes();
  notFound({}, r3);
  console.error = log;
  assert.equal(r1.statusCode, 500);
  assert.equal(r2.statusCode, 400);
  assert.equal(r3.statusCode, 404);
});
