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
  store.history[store.activeId] = entries.slice(-HISTORY_LIMIT);
  writeStore(store);
}
