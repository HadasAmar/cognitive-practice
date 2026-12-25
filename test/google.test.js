// Google sign-in on an address that someone else registered and never verified. Needs a local mongod.
const assert = require("node:assert/strict");
const test = require("node:test");
const { spawn } = require("node:child_process");
const { mkdtemp, rm } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { createServer } = require("node:net");
const { once } = require("node:events");

test("Google sign-in removes the password of an unverified registration", async (t) => {
  Object.assign(process.env, { DEV: "1", SMTP_HOST: "", SUMIT_COMPANY_ID: "", SUMIT_API_KEY: "", GOOGLE_CLIENT_ID: "test-client" });
  const { OAuth2Client } = require("google-auth-library");
  t.mock.method(OAuth2Client.prototype, "verifyIdToken", async () => ({
    getPayload: () => ({ sub: "google-1", email: "owner@example.test", email_verified: true, name: "בעלת הכתובת" }),
  }));
  const dir = await mkdtemp(join(tmpdir(), "testtay-google-"));
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const mongoPort = probe.address().port;
  probe.close();
  const mongo = spawn("mongod", ["--dbpath", dir, "--bind_ip", "127.0.0.1", "--port", String(mongoPort), "--nounixsocket", "--logpath", join(dir, "mongo.log")]);
  const exited = once(mongo, "exit");
  process.env.MONGODB_URI = `mongodb://127.0.0.1:${mongoPort}`;
  process.env.MONGODB_DB = "testtay_google";

  const { connect } = require("../server/db");
  let connection;
  for (let i = 0; !connection; i += 1) {
    try { connection = await connect(); } catch (error) { if (i > 40) throw error; await new Promise((r) => setTimeout(r, 200)); }
  }
  const { client, db } = connection;
  const { createApp } = require("../server/index");
  const server = createApp(db).listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}/api/auth`;
  t.after(async () => {
    server.close();
    await client.close();
    mongo.kill();
    await exited;
    await rm(dir, { recursive: true, force: true });
  });

  const post = (path, body) => fetch(`${base}${path}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const account = { email: "owner@example.test", password: "someone-elses-password" };

  const signup = await post("/signup", { ...account, name: "מישהי אחרת", age: 30 });
  assert.equal(signup.status, 201);
  const oldCookie = signup.headers.getSetCookie().map((line) => line.split(";")[0]).join("; ");
  assert.equal((await post("/google", { credential: "x" })).status, 200);

  assert.equal((await post("/login", account)).status, 401);
  const me = await (await fetch(`${base}/me`, { headers: { Cookie: oldCookie } })).json();
  assert.equal(me.user, null);
});
