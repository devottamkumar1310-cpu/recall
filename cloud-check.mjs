import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { workspace } from "./worker.mjs";
import assert from "node:assert/strict";
const db = new DatabaseSync(":memory:");
db.exec(readFileSync("drizzle/0001_workspaces.sql", "utf8"));
const DB = {
  prepare: (sql) => ({
    bind: (...args) => ({
      first: () => db.prepare(sql).get(...args),
      run: () => ({ meta: db.prepare(sql).run(...args) }),
    }),
  }),
};
const call = async (user, payload, owner, origin = "https://example.org") =>
  workspace(
    new Request("https://example.org/api/workspace", {
      method: payload ? "PUT" : "GET",
      headers: {
        ...(user ? { "oai-authenticated-user-id": user } : {}),
        origin,
        "content-type": "application/json",
        "x-recall-owner": owner || "",
      },
      body: JSON.stringify(payload),
    }),
    { DB },
  );
assert.equal((await call()).status, 401);
let a = await (await call("a")).json(),
  data = { revision: 0, state: { id: 0, sets: [{ cards: ["private"] }] } };
assert.equal((await call("b", data, a.owner)).status, 403);
assert.equal((await call("a", data, a.owner, "https://other.org")).status, 403);
assert.equal((await call("a", data, a.owner)).status, 200);
assert.equal((await call("a", data, a.owner)).status, 409);
assert.equal((await (await call("b")).json()).state, null);
assert.deepEqual((await (await call("a")).json()).state, data.state);
data.revision = 1;
assert.equal((await call("a", data, a.owner)).status, 200);
assert.equal((await call("a", data, a.owner)).status, 409);
console.log(
  "Private workspace isolation, origin, round-trip and conflict checks passed",
);
