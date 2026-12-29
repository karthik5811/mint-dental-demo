import assert from "node:assert/strict";
import { day } from "./model.js";
let d,
  headers = { "X-Demo": crypto.randomUUID() };
async function run(a, fail = false) {
  const res = await fetch("http://127.0.0.1:8787/api", {
    headers,
    method: a ? "POST" : "GET",
    body: a && JSON.stringify({ ...a, rev: d.rev }),
  });
  const json = await res.json();
  if (fail) return assert(json.error);
  assert(!json.error, json.error);
  d = json;
}
await run();
const a = {
  type: "book",
  doc: 0,
  s: 1,
  date: day(5),
  time: "10:00",
  name: "Test",
  email: "test@example.com",
  wa: true,
};
await run(a);
await run(a, true);
const id = d.visits.at(-1).id;
await run({ ...a, id, time: "11:00" });
await run({ id, type: "Cancelled" });
assert.equal(d.outbox.length, 3);
await run({ type: "off", doc: 0, date: a.date });
await run(a, true);
await run({ type: "chat", q: "hours?" });
assert(d.messages.length);
await run({
  type: "lead",
  name: "Test",
  note: "Hello",
  contact: "demo@example.com",
});
await run({ type: "status", i: 0, status: "Converted" });
await run();
assert.equal(d.leads[0].status, "Converted");
console.log("Demo checks passed");
