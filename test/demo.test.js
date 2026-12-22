// Anonymous counts of the sample exam (server/demo.js) and of visits (server/visits.js), against a throwaway MongoDB.
// Needs a local mongod.
const assert = require("node:assert/strict");
const test = require("node:test");
const { spawn } = require("node:child_process");
const { mkdtemp, rm } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { createServer } = require("node:net");
const { once } = require("node:events");

test("the sample exam and visits are counted without an account, and the admin sees the totals", async (t) => {
  Object.assign(process.env, { DEV: "1", SMTP_HOST: "", SUMIT_COMPANY_ID: "", SUMIT_API_KEY: "" });
  const dir = await mkdtemp(join(tmpdir(), "testtay-demo-"));
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const mongoPort = probe.address().port;
  probe.close();
  const mongo = spawn("mongod", ["--dbpath", dir, "--bind_ip", "127.0.0.1", "--port", String(mongoPort), "--nounixsocket", "--logpath", join(dir, "mongo.log")]);
  const exited = once(mongo, "exit");
  process.env.MONGODB_URI = `mongodb://127.0.0.1:${mongoPort}`;
  process.env.MONGODB_DB = "testtay_demo";

  const { connect } = require("../server/db");
  let connection;
  for (let i = 0; !connection; i += 1) {
    try { connection = await connect(); } catch (error) { if (i > 40) throw error; await new Promise((r) => setTimeout(r, 200)); }
  }
  const { client, db } = connection;
  const { createApp } = require("../server/index");
  const { hashPassword } = require("../server/security");
  const server = createApp(db).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    server.close();
    await client.close();
    mongo.kill();
    await exited;
    await rm(dir, { recursive: true, force: true });
  });

  const users = db.collection("users");
  const password = "secret-password";
  const { insertedId: userId } = await users.insertOne({
    name: "דנה כהן", email: "dana@example.test", emailVerified: true, createdAt: new Date(),
    passwordHash: await hashPassword(password), subscription: { startsAt: new Date(), endsAt: new Date(Date.now() + 86400000) },
  });
  await users.insertOne({
    name: "מנהלת", email: "admin@example.test", role: "admin", emailVerified: true, createdAt: new Date(),
    passwordHash: await hashPassword(password),
  });

  // A browser: keeps its own cookies.
  function browser() {
    const jar = new Map();
    return async (path, { body, method, headers = {} } = {}) => {
      const res = await fetch(`${base}/api${path}`, {
        method: method || (body ? "POST" : "GET"),
        headers: { ...headers, "Content-Type": "application/json", Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") },
        body: body ? JSON.stringify(body) : undefined,
      });
      for (const line of res.headers.getSetCookie()) {
        const [pair] = line.split(";");
        const [key, ...rest] = pair.split("=");
        if (/Expires=Thu, 01 Jan 1970/.test(line)) jar.delete(key);
        else jar.set(key, rest.join("="));
      }
      return { status: res.status, json: await res.json() };
    };
  }
  const signIn = (b, email = "dana@example.test") => b("/auth/login", { body: { email, password } });

  // A visitor without an account: two runs, one of them her first finish.
  const visitor = browser();
  assert.equal((await visitor("/demo", { body: { event: "start" } })).status, 200);
  assert.equal((await visitor("/demo", { body: { event: "finish", first: true } })).status, 200);
  assert.equal((await visitor("/demo", { body: { event: "start" } })).status, 200);
  assert.equal((await visitor("/demo", { body: { event: "finish", first: false } })).status, 200);
  assert.equal((await visitor("/demo", { body: { event: "other" } })).status, 400);
  assert.equal((await visitor("/demo", { body: { event: "finish", first: "yes" } })).status, 200);

  const rows = await db.collection("demo_stats").find().toArray();
  assert.equal(rows.length, 1);
  assert.deepEqual([rows[0].started, rows[0].finished, rows[0].people], [2, 3, 1]);
  assert.deepEqual(Object.keys(rows[0]).sort(), ["_id", "day", "finished", "people", "started"]);

  // Only the admin sees the totals.
  const dana = browser();
  assert.equal((await signIn(dana)).status, 200);
  assert.equal((await dana("/admin/overview")).status, 403);
  const admin = browser();
  assert.equal((await signIn(admin, "admin@example.test")).status, 200);
  const overview = await admin("/admin/overview");
  assert.deepEqual(overview.json.demo.month, { started: 2, finished: 3, people: 1 });
  assert.deepEqual(overview.json.demo.all, { started: 2, finished: 3, people: 1 });

  // Visits: where they came from, and the device.
  const phone = { "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148" };
  const visit = (body, headers = {}) => visitor("/visit", { body, headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0)", ...headers } });
  assert.equal((await visit({ from: "www.google.co.il", first: true })).status, 200);
  await visit({ from: "l.instagram.com" }, phone);
  await visit({ from: "", utm: "ig" }, phone);
  await visit({ from: "some.blog.example", first: true });
  await visit({ from: "evil.$where" });
  await visit({ from: "www.google.com" }, { "User-Agent": "Googlebot/2.1" }); // a crawler: not counted

  const day = await db.collection("visit_stats").findOne();
  assert.equal(day.visits, 5);
  assert.equal(day.people, 2);
  assert.deepEqual(day.sources, { google: 1, instagram: 2, some_blog_example: 1, evil_where: 1 });
  assert.equal(day.countries, undefined);
  assert.deepEqual(day.devices, { desktop: 3, mobile: 2 });

  assert.equal((await dana("/admin/visits")).status, 403);
  const report = (await admin("/admin/visits?range=7")).json;
  assert.equal(report.days.length, 7);
  assert.equal(report.days.at(-1).visits, 5);
  assert.equal(report.visits, 5);
  assert.deepEqual(report.sources[0], { key: "instagram", visits: 2 });
  assert.equal((await admin("/admin/visits?range=nonsense")).json.days.length, 30);
});
