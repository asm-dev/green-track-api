import { test, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

const redisMock = {
  get: async () => null,
  setEx: async () => {},
  del: async () => {},
};

const Event = { findAll: mock.fn(), create: mock.fn() };
const Report = {
  findAll: mock.fn(),
  create: mock.fn(),
  findByPk: mock.fn(),
};
class VolunteerSignup {
  static find = mock.fn();
  static saved = [];
  constructor(data) {
    Object.assign(this, data);
  }
  async save() {
    VolunteerSignup.saved.push(this);
  }
}

mock.module("../config/redis.js", { defaultExport: redisMock });
mock.module("../models/event-model.js", { defaultExport: Event });
mock.module("../models/report-model.js", { defaultExport: Report });
mock.module("../models/volunteer-signup-model.js", {
  defaultExport: VolunteerSignup,
});

const { default: app } = await import("../app.js");

beforeEach(() => {
  for (const m of [
    Event.findAll,
    Event.create,
    Report.findAll,
    Report.create,
    Report.findByPk,
    VolunteerSignup.find,
  ]) {
    m.mock.resetCalls();
    m.mock.mockImplementation(async () => undefined);
  }
  VolunteerSignup.saved.length = 0;
  redisMock.get = async () => null;
  redisMock.setEx = async () => {};
  redisMock.del = async () => {};
});

test("GET /events/upcoming returns events", async () => {
  Event.findAll.mock.mockImplementation(async () => [{ id: 1, title: "A" }]);
  const res = await request(app).get("/events/upcoming").expect(200);
  assert.deepEqual(res.body, [{ id: 1, title: "A" }]);
});

test("GET /events/upcoming still works when Redis is down", async () => {
  const boom = async () => {
    throw new Error("redis down");
  };
  redisMock.get = boom;
  redisMock.setEx = boom;
  Event.findAll.mock.mockImplementation(async () => [{ id: 1 }]);
  const res = await request(app).get("/events/upcoming").expect(200);
  assert.deepEqual(res.body, [{ id: 1 }]);
});

test("POST /events creates an event", async () => {
  Event.create.mock.mockImplementation(async (b) => ({ id: 1, ...b }));
  const res = await request(app)
    .post("/events")
    .send({ title: "T", location: "L", date: "2030-01-01T00:00:00Z" })
    .expect(201);
  assert.equal(res.body.id, 1);
  assert.equal(Event.create.mock.callCount(), 1);
});

test("POST /events rejects invalid body with 400", async () => {
  await request(app).post("/events").send({ title: "" }).expect(400);
  assert.equal(Event.create.mock.callCount(), 0);
});

test("GET /reports returns all reports", async () => {
  Report.findAll.mock.mockImplementation(async () => [{ id: 1 }]);
  const res = await request(app).get("/reports").expect(200);
  assert.deepEqual(res.body, [{ id: 1 }]);
});

test("GET /reports/active filters by status", async () => {
  Report.findAll.mock.mockImplementation(async () => []);
  await request(app).get("/reports/active").expect(200);
  assert.deepEqual(Report.findAll.mock.calls[0].arguments[0], {
    where: { status: "active" },
  });
});

test("POST /reports creates a report", async () => {
  Report.create.mock.mockImplementation(async (b) => ({ id: 2, ...b }));
  const res = await request(app)
    .post("/reports")
    .send({ description: "d", location: "l" })
    .expect(201);
  assert.equal(res.body.id, 2);
});

test("PUT /reports/:id returns 404 when missing", async () => {
  await request(app).put("/reports/9").send({ status: "resolved" }).expect(404);
});

test("PUT /reports/:id updates an existing report", async () => {
  const report = { id: 1, update: mock.fn(async () => {}) };
  Report.findByPk.mock.mockImplementation(async () => report);
  await request(app).put("/reports/1").send({ status: "resolved" }).expect(200);
  assert.deepEqual(report.update.mock.calls[0].arguments[0], {
    status: "resolved",
  });
});

test("PUT /reports/:id rejects a non-numeric id", async () => {
  await request(app).put("/reports/abc").send({ status: "active" }).expect(400);
});

test("DELETE /reports/:id removes a report", async () => {
  const report = { destroy: mock.fn(async () => {}) };
  Report.findByPk.mock.mockImplementation(async () => report);
  await request(app).delete("/reports/1").expect(204);
  assert.equal(report.destroy.mock.callCount(), 1);
});

test("DELETE /reports/:id returns 404 when missing", async () => {
  await request(app).delete("/reports/1").expect(404);
});

test("GET /volunteers/:eventId lists signups", async () => {
  VolunteerSignup.find.mock.mockImplementation(async () => [{ name: "Ana" }]);
  const res = await request(app).get("/volunteers/5").expect(200);
  assert.deepEqual(res.body, [{ name: "Ana" }]);
  assert.deepEqual(VolunteerSignup.find.mock.calls[0].arguments[0], {
    eventId: "5",
  });
});

test("POST /volunteers saves a signup", async () => {
  const body = { eventId: "5", name: "Ana", email: "ana@example.com" };
  const res = await request(app).post("/volunteers").send(body).expect(201);
  assert.equal(res.body.email, body.email);
  assert.equal(VolunteerSignup.saved.length, 1);
});

test("POST /volunteers rejects an invalid email", async () => {
  await request(app)
    .post("/volunteers")
    .send({ eventId: "5", name: "Ana", email: "nope" })
    .expect(400);
});

test("unknown routes return 404 JSON", async () => {
  const res = await request(app).get("/nope").expect(404);
  assert.ok(res.body.error);
});
