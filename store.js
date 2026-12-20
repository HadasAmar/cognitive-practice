const HISTORY_LIMIT = 200;
const OLD_KEYS = ["cognitive-practice-store-v2", "cognitive-practice-history-v1"];

// Older versions kept profiles and history in this browser. Drop that copy:
// a signed-in account keeps its history on the server, and the sample exam is never saved.
try {
  OLD_KEYS.forEach((key) => localStorage.removeItem(key));
} catch {
  /* ignore */
}

function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function emptyStore() {
  return { version: 2, activeId: null, profiles: [], history: {} };
}

// This page only. A reload reads the account's history from the server again.
let store = emptyStore();

function readStore() {
  return store;
}

function writeStore(next) {
  store = next;
}

function listProfiles() {
  return readStore().profiles.slice().sort((a, b) => a.name.localeCompare(b.name, "he"));
}

function getActiveProfile() {
  const current = readStore();
  return current.profiles.find((profile) => profile.id === current.activeId) || null;
}

function setActiveProfile(profileId) {
  const current = readStore();
  if (!current.profiles.some((profile) => profile.id === profileId)) return null;
  current.activeId = profileId;
  writeStore(current);
  return getActiveProfile();
}

function createProfile(name) {
  const trimmed = String(name || "").trim().slice(0, 24);
  if (!trimmed) return null;
  const current = readStore();
  const profile = {
    id: createId("user"),
    name: trimmed,
    createdAt: new Date().toISOString(),
  };
  current.profiles.push(profile);
  current.history[profile.id] = [];
  current.activeId = profile.id;
  writeStore(current);
  return profile;
}

function deleteProfile(profileId) {
  const current = readStore();
  current.profiles = current.profiles.filter((profile) => profile.id !== profileId);
  delete current.history[profileId];
  if (current.activeId === profileId) {
    current.activeId = current.profiles[0]?.id || null;
  }
  writeStore(current);
}

// A copy: saveHistory finds the new rows by comparing with the stored list.
function loadHistory() {
  const current = readStore();
  if (!current.activeId) return [];
  const rows = current.history[current.activeId];
  return Array.isArray(rows) ? rows.slice() : [];
}

function saveHistory(entries) {
  const current = readStore();
  if (!current.activeId) return;
  const previous = current.history[current.activeId] || [];
  current.history[current.activeId] = entries.slice(-HISTORY_LIMIT);
  writeStore(current);
  syncHistory(current.activeId, previous, entries);
}

// A signed-in account's new rows go to the server. This page keeps them until the next reload.
function syncHistory(profileId, previous, entries) {
  if (!String(profileId).startsWith("acct-") || !window.Auth?.history) return;
  if (!entries.length) {
    clearSeen(); // the server clears it together with the history
    window.Auth.history.clear().catch(() => {});
    return;
  }
  const known = new Set(previous.map((row) => row.id));
  const added = entries.filter((row) => !known.has(row.id));
  if (added.length) window.Auth.history.save(added).catch(() => {});
}

// Replaces this page's history with the server's, and returns rows the server is still missing.
function mergeServerHistory(profileId, serverRows) {
  const current = readStore();
  const local = Array.isArray(current.history[profileId]) ? current.history[profileId] : [];
  const byId = new Map(serverRows.map((row) => [row.id, row]));
  const missing = local.filter((row) => !byId.has(row.id));
  missing.forEach((row) => byId.set(row.id, row));
  current.history[profileId] = [...byId.values()]
    .sort((a, b) => new Date(a.at) - new Date(b.at))
    .slice(-HISTORY_LIMIT);
  writeStore(current);
  return missing;
}

function loadHistoryFor(profileId) {
  const rows = readStore().history[profileId];
  return Array.isArray(rows) ? rows : [];
}

// ---------------------------------------------------------------- questions already met

// Per topic, short question keys from the oldest to the latest. The draw (questions.js) prefers what is not here.
// seenPending holds what the server has not got yet; it goes up once per round, not once per question.
let seenKeys = {};
let seenPending = {};

function seenIn(sectionId) {
  return seenKeys[sectionId] || [];
}

function pushSeen(target, sectionId, keys) {
  const fresh = new Set(keys);
  target[sectionId] = (target[sectionId] || []).filter((key) => !fresh.has(key)).concat([...fresh]);
}

function noteSeen(sectionId, question) {
  const key = questionKey(sectionId, question);
  pushSeen(seenKeys, sectionId, [key]);
  pushSeen(seenPending, sectionId, [key]);
}

function clearSeen() {
  seenKeys = {};
  seenPending = {};
}

// The server's list, with whatever this page has not sent yet on top.
function setSeen(fromServer) {
  seenKeys = { ...fromServer };
  Object.entries(seenPending).forEach(([sectionId, keys]) => pushSeen(seenKeys, sectionId, keys));
}

// Sends what is waiting. If it fails, it waits for the next time.
function flushSeen() {
  const profileId = readStore().activeId;
  if (!Object.keys(seenPending).length || !String(profileId).startsWith("acct-") || !window.Auth?.seen) return;
  const batch = seenPending;
  seenPending = {};
  window.Auth.seen.save(batch).catch(() => {
    if (readStore().activeId !== profileId) return;
    const later = seenPending;
    seenPending = batch;
    Object.entries(later).forEach(([sectionId, keys]) => pushSeen(seenPending, sectionId, keys));
  });
}

// Signed-in accounts get their own profile, keyed by the account id.
function upsertAccountProfile({ uid, name, email }) {
  const current = readStore();
  const id = `acct-${uid}`;
  let profile = current.profiles.find((item) => item.id === id);
  if (!profile) {
    profile = { id, account: true, name: "", email: "", createdAt: new Date().toISOString() };
    current.profiles.push(profile);
    current.history[id] = current.history[id] || [];
  }
  profile.name = String(name || "").trim() || (email ? email.split("@")[0] : "מתרגלת");
  profile.email = email || "";
  current.activeId = id;
  writeStore(current);
  return profile;
}

function clearActiveProfile() {
  clearSeen();
  writeStore(emptyStore());
}
