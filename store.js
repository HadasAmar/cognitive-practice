const STORE_KEY = "cognitive-practice-store-v2";
const LEGACY_HISTORY_KEY = "cognitive-practice-history-v1";
const HISTORY_LIMIT = 200;

function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function emptyStore() {
  return { version: 2, activeId: null, profiles: [], history: {} };
}

function readStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return {
          version: 2,
          activeId: parsed.activeId || null,
          profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
          history: parsed.history && typeof parsed.history === "object" ? parsed.history : {},
        };
      }
    }
  } catch {
    /* ignore */
  }

  const store = emptyStore();
  try {
    const legacy = localStorage.getItem(LEGACY_HISTORY_KEY);
    const rows = legacy ? JSON.parse(legacy) : [];
    if (Array.isArray(rows) && rows.length) {
      const profile = {
        id: createId("user"),
        name: "לומד/ת",
        createdAt: new Date().toISOString(),
      };
      store.profiles = [profile];
      store.activeId = profile.id;
      store.history[profile.id] = rows.slice(-HISTORY_LIMIT);
      writeStore(store);
      localStorage.removeItem(LEGACY_HISTORY_KEY);
    }
  } catch {
    /* ignore */
  }
  return store;
}

function writeStore(store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function listProfiles() {
  return readStore().profiles.slice().sort((a, b) => a.name.localeCompare(b.name, "he"));
}

function getActiveProfile() {
  const store = readStore();
  return store.profiles.find((profile) => profile.id === store.activeId) || null;
}

function setActiveProfile(profileId) {
  const store = readStore();
  if (!store.profiles.some((profile) => profile.id === profileId)) return null;
  store.activeId = profileId;
  writeStore(store);
  return getActiveProfile();
}

function createProfile(name) {
  const trimmed = String(name || "").trim().slice(0, 24);
  if (!trimmed) return null;
  const store = readStore();
  const profile = {
    id: createId("user"),
    name: trimmed,
    createdAt: new Date().toISOString(),
  };
  store.profiles.push(profile);
  store.history[profile.id] = [];
  store.activeId = profile.id;
  writeStore(store);
  return profile;
}

function deleteProfile(profileId) {
  const store = readStore();
  store.profiles = store.profiles.filter((profile) => profile.id !== profileId);
  delete store.history[profileId];
  if (store.activeId === profileId) {
    store.activeId = store.profiles[0]?.id || null;
  }
  writeStore(store);
}

function loadHistory() {
  const store = readStore();
  if (!store.activeId) return [];
  const rows = store.history[store.activeId];
  return Array.isArray(rows) ? rows : [];
}

function saveHistory(entries) {
  const store = readStore();
  if (!store.activeId) return;
  const previous = store.history[store.activeId] || [];
  store.history[store.activeId] = entries.slice(-HISTORY_LIMIT);
  writeStore(store);
  syncHistory(store.activeId, previous, entries);
}

// Signed-in accounts keep their history on the server too; this browser holds a copy.
function syncHistory(profileId, previous, entries) {
  if (!String(profileId).startsWith("acct-") || !window.Auth?.history) return;
  if (!entries.length) {
    window.Auth.history.clear().catch(() => {});
    return;
  }
  const known = new Set(previous.map((row) => row.id));
  const added = entries.filter((row) => !known.has(row.id));
  if (added.length) window.Auth.history.save(added).catch(() => {});
}

// Merges the server's history with this browser's copy. Returns rows the server is missing.
function mergeServerHistory(profileId, serverRows) {
  const store = readStore();
  const local = Array.isArray(store.history[profileId]) ? store.history[profileId] : [];
  const byId = new Map(serverRows.map((row) => [row.id, row]));
  const missing = local.filter((row) => !byId.has(row.id));
  missing.forEach((row) => byId.set(row.id, row));
  store.history[profileId] = [...byId.values()]
    .sort((a, b) => new Date(a.at) - new Date(b.at))
    .slice(-HISTORY_LIMIT);
  writeStore(store);
  return missing;
}

function loadHistoryFor(profileId) {
  const rows = readStore().history[profileId];
  return Array.isArray(rows) ? rows : [];
}

// Signed-in accounts get their own profile, keyed by the account id.
// History stays on this device; signing out only clears the active profile.
function upsertAccountProfile({ uid, name, email }) {
  const store = readStore();
  const id = `acct-${uid}`;
  let profile = store.profiles.find((item) => item.id === id);
  if (!profile) {
    profile = { id, account: true, name: "", email: "", createdAt: new Date().toISOString() };
    store.profiles.push(profile);
    store.history[id] = store.history[id] || [];
  }
  profile.name = String(name || "").trim() || (email ? email.split("@")[0] : "מתרגלת");
  profile.email = email || "";
  store.activeId = id;
  writeStore(store);
  return profile;
}

function clearActiveProfile() {
  const store = readStore();
  store.activeId = null;
  writeStore(store);
}
