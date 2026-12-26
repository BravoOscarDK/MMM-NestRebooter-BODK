const {schedule, due} = require("../lib/schedule");
const assert = require("node:assert/strict");
const test = require("node:test");
const entry = config => ({module:"MMM-NestRebooter-BODK", config});
const plan = day => schedule([entry({day, time:"04:00"})]);
const monday = new Date(2026, 11, 28, 4, 0, 59);
test("weekly, daily and exact local minute", () => {
  for (const day of ["Mandag","monday","all","alle dage"]) assert.ok(due(plan(day), monday));
  assert.ok(!due(plan("søndag"), monday));
  assert.ok(due(plan("søndag"), new Date(2026,11,27,4)));
  assert.ok(!due(plan("all"), new Date(2026,11,28,4,1)));
});
test("no accidental schedules", () => {
  assert.equal(schedule([entry({})]).mode, "off");
  assert.equal(plan("bad").mode, "invalid");
  assert.equal(schedule([entry({day:"all", time:"24:00"})]).mode, "invalid");
  assert.equal(schedule([entry({}),entry({})]).mode, "invalid");
});
