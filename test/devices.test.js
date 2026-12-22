// Up to three devices for each account (server/devices.js), against a throwaway MongoDB. Needs a local mongod.
const assert = require("node:assert/strict");
const test = require("node:test");
const { spawn } = require("node:child_process");
const { mkdtemp, rm } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { createServer } = require("node:net");
const { once } = require("node:events");

test("three devices, a request from the fourth, and a reset by the admin", async (t) => {
  Object.assign(process.env, { DEV: "1", SMTP_HOST: "", SUMIT_COMPANY_ID: "", SUMIT_API_KEY: "" });
  const dir = await mkdtemp(join(tmpdir(), "testtay-devices-"));
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const mongoPort = probe.address().port;
  probe.close();
  const mongo = spawn("mongod", ["--dbpath", dir, "--bind_ip", "127.0.0.1", "--port", String(mongoPort), "--nounixsocket", "--logpath", join(dir, "mongo.log")]);
  const exited = once(mongo, "exit");
  process.env.MONGODB_URI = `mongodb://127.0.0.1:${mongoPort}`;
  process.env.MONGODB_DB = "testtay_devices";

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
    return async (path, { body, method } = {}) => {
      const res = await fetch(`${base}/api${path}`, {
        method: method || (body ? "POST" : "GET"),
        headers: { "Content-Type": "application/json", Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") },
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

  const [phone, laptop, tablet, friend] = [browser(), browser(), browser(), browser()];
  for (const device of [phone, laptop, tablet]) assert.equal((await signIn(device)).status, 200);
  assert.equal((await users.findOne({ _id: userId })).devices.length, 3);

  // The fourth is refused, with a token to ask for a reset.
  const refused = await signIn(friend);
  assert.equal(refused.status, 403);
  assert.equal(refused.json.error, "too_many_devices");
  assert.ok(refused.json.deviceToken);

  // A known device still signs in (and takes over, one place at a time).
  assert.equal((await signIn(phone)).status, 200);
  assert.equal((await phone("/history")).status, 200);
  assert.equal((await users.findOne({ _id: userId })).devices.length, 3);

  // The request reaches the admin.
  assert.equal((await friend("/auth/devices-request", { body: { token: "wrong" } })).status, 400);
  assert.equal((await friend("/auth/devices-request", { body: { token: refused.json.deviceToken, note: "החלפתי טלפון" } })).status, 200);
  const message = await db.collection("messages").findOne({ userId, kind: "devices" });
  assert.equal(message.message, "החלפתי טלפון");

  const admin = browser();
  // The admin herself has no limit.
  for (let i = 0; i < 4; i += 1) assert.equal((await signIn(browser(), "admin@example.test")).status, 200);
  assert.equal((await signIn(admin, "admin@example.test")).status, 200);
  const detail = await admin(`/admin/users/${userId}`);
  assert.equal(detail.json.user.deviceList.length, 3);
  assert.ok(detail.json.user.devicesRequestedAt);
  assert.equal(detail.json.messages[0].devices, true);
  assert.ok(!JSON.stringify(detail.json).includes((await users.findOne({ _id: userId })).devices[0].id));

  assert.equal((await admin(`/admin/users/${userId}/devices`, { method: "DELETE" })).status, 200);
  const after = await users.findOne({ _id: userId });
  assert.deepEqual(after.devices, []);
  assert.equal(after.devicesRequestedAt, undefined);
  assert.equal((await db.collection("messages").findOne({ _id: message._id })).handled, true);

  // The phone, still signed in, takes its place back by itself. Then the new device gets in.
  assert.equal((await phone("/history")).status, 200);
  assert.equal((await signIn(friend)).status, 200);
  assert.equal((await users.findOne({ _id: userId })).devices.length, 2);
});
