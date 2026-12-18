const app = document.getElementById("app");
const homeBtn = document.getElementById("home-btn");
const topSide = document.getElementById("top-side");
const nav = document.getElementById("nav");

const DEFAULT_TEST_SECONDS = 120;
const AUTO_NEXT_MS = 380;
const PASS_PERCENT = 70;
const CHOICE_LETTERS = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח"];

// Focus screens: no grid paper, no Tai, no navigation. Only the question.
const FOCUS_MODES = new Set(["manual", "examples", "gate", "test", "exam-gate", "exam-part"]);
const GRID_MODES = new Set(["home", "results", "progress", "profiles", "exam-results", "welcome"]);
const NAV_FOR_MODE = {
  home: "home",
  levels: "home",
  "exam-intro": "exam",
  "exam-results": "exam",
  progress: "progress",
  profiles: "profiles",
};

const TIPS = [
  "בסדרות: קודם הפרשים, אחר כך כפל, ורק בסוף שתי סדרות שזורות.",
  "בצמדים: עוברים על המחרוזת בקבוצות של 3–4 תווים, לא בבת אחת.",
  "נתקעת? מדלגים. אפשר לחזור לכל שאלה מהנקודות שלמעלה.",
  "בתיבות: סופרים רק פאות משותפות. פינה או מקצוע לא נחשבים.",
  "בתחביר: קודם מסמנים את כיוון הספירה, ורק אז סופרים.",
  "דקה של נשימה לפני מבחן מלא שווה יותר מעוד סבב חטוף.",
];

const state = {
  sectionId: null,
  mode: "home",
  level: "easy",
  exampleIndex: 0,
  testIndex: 0,
  answers: [],
  timerId: null,
  remaining: DEFAULT_TEST_SECONDS,
  usedSeconds: 0,
  autoNextId: null,
  manualOpen: false,
  savedAttempt: false,
  skipExamples: false,
  lastResult: null,
  session: { examples: [], test: [] },
  exam: null,
  progressLevel: "easy",
};

/* ---------- helpers ---------- */

function sectionSeconds(section = currentSection(), level = state.level) {
  if (state.exam && section) {
    if (state.exam.demo) return demoSeconds(section.id);
    return EXAM_SECONDS[section.id] || DEFAULT_TEST_SECONDS;
  }
  if (section?.hasManual) {
    const base = section.seconds || 480;
    if (level === "easy") return Math.round(base * 0.85);
    if (level === "hard") return Math.round(base * 1.1);
    return base;
  }
  const base = section?.seconds || DEFAULT_TEST_SECONDS;
  if (level === "easy") return Math.round(base * 1.15);
  if (level === "hard") return Math.round(base * 0.85);
  return base;
}

function levelTitle(levelId = state.level) {
  return LEVELS.find((level) => level.id === levelId)?.title || levelId;
}

function levelBarsHtml(levelIdOrBars, label = "") {
  const bars = typeof levelIdOrBars === "number"
    ? levelIdOrBars
    : (LEVELS.find((level) => level.id === levelIdOrBars)?.bars || 1);
  const marks = [1, 2].map((n) => `<i class="${n <= bars ? "on" : ""}"></i>`).join("");
  return `<span class="level-bars" aria-label="${label || (bars === 1 ? "פס אחד" : "שני פסים")}">${marks}</span>`;
}

function formatMinutesLabel(seconds) {
  const minutes = seconds / 60;
  if (Number.isInteger(minutes)) return minutes === 1 ? "דקה אחת" : `${minutes} דקות`;
  return `${seconds} שניות`;
}

function formatClock(seconds) {
  const safe = Math.max(0, Math.round(seconds || 0));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function isPracticeRow(row) {
  return !row.kind || row.kind === "practice";
}

function sectionBest(sectionId, history = loadHistory(), level = null) {
  const rows = history.filter((row) => row.sectionId === sectionId && (!level || row.level === level) && isPracticeRow(row));
  if (!rows.length) return null;
  return rows.reduce((best, row) => (row.percent > best.percent ? row : best), rows[0]);
}

function sectionLatest(sectionId, history = loadHistory(), level = null) {
  const rows = history.filter((row) => row.sectionId === sectionId && (!level || row.level === level) && isPracticeRow(row));
  return rows.length ? rows[rows.length - 1] : null;
}

function sectionAttempts(sectionId, history, level = null) {
  return history.filter((row) => row.sectionId === sectionId && (!level || row.level === level) && isPracticeRow(row)).length;
}

function formatShortDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("he-IL", { day: "numeric", month: "short" });
}

function currentSection() {
  return SECTIONS.find((section) => section.id === state.sectionId);
}

function exampleQuestions() {
  return state.session.examples || [];
}

function testQuestions() {
  return state.session.test || [];
}

function levelBadge() {
  return `${levelBarsHtml(state.level)} <span>${levelTitle()}</span>`;
}

function pickTip() {
  return TIPS[Math.floor(Math.random() * TIPS.length)];
}

/* ---------- screen shell ---------- */

function clearTimers() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
  if (state.autoNextId) {
    clearTimeout(state.autoNextId);
    state.autoNextId = null;
  }
}

function setScreen(mode) {
  state.mode = mode;
  document.body.classList.toggle("focus", FOCUS_MODES.has(mode));
  document.body.classList.toggle("grid-paper", GRID_MODES.has(mode));
  updateNav();
  window.scrollTo(0, 0);
}

function updateNav() {
  const profile = getActiveProfile();
  nav.hidden = !profile;
  const active = NAV_FOR_MODE[state.mode] || "";
  nav.querySelectorAll("[data-nav]").forEach((button) => {
    const on = button.dataset.nav === active;
    button.classList.toggle("active", on);
    if (on) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
}

function setTopSide(html) {
  topSide.innerHTML = html || "";
}

function profileChip(profile = getActiveProfile()) {
  if (!profile) return "";
  return `
    <button type="button" class="profile-chip" id="profile-chip" title="החלפת פרופיל">
      <span class="chip-avatar">${escapeXml(profile.name.trim().charAt(0) || "?")}</span>
      <span>${escapeXml(profile.name)}</span>
    </button>
  `;
}

// The "profile" tab: the account page when signed in, local profiles otherwise.
function showMe() {
  if (AUTH_ENABLED) showAccount();
  else showProfiles();
}

function setProfileTop() {
  setTopSide(profileChip());
  document.getElementById("profile-chip")?.addEventListener("click", () => {
    if (confirmLeave()) showMe();
  });
}

function setTimeTrack(active) {
  const track = document.getElementById("time-track");
  const fill = document.getElementById("time-fill");
  if (!track || !fill) return;
  track.hidden = !active;
  if (!active) {
    fill.style.width = "100%";
    fill.className = "time-fill";
  }
}

function focusLabel() {
  const section = currentSection();
  if (!section) return "";
  const tail = state.exam
    ? `${state.exam.demo ? "מבחן לדוגמה" : "מבחן"} · חלק ${state.exam.index + 1}/${state.exam.sectionIds.length}`
    : levelTitle();
  return `${section.title} · ${tail}`;
}

function timerHtml() {
  return `<small>נותרו</small><b>${formatClock(state.remaining)}</b>`;
}

function focusBar({ label = focusLabel(), count = "", timer = false } = {}) {
  setTopSide(`
    <div class="focus-bar">
      <div class="fb-start">
        <button type="button" class="fb-exit" id="fb-exit" aria-label="יציאה" title="יציאה">✕</button>
        <span class="fb-label">${label}</span>
      </div>
      <span class="fb-count">${count}</span>
      <span class="fb-timer" id="fb-timer" aria-live="off">${timer ? timerHtml() : ""}</span>
    </div>
  `);
  document.getElementById("fb-exit").addEventListener("click", () => {
    if (confirmLeave()) showEntry();
  });
}

// Asks before throwing away a running test or a full exam.
function confirmLeave() {
  if (state.exam && state.mode !== "exam-results") {
    const question = state.exam.demo
      ? "לצאת מהמבחן לדוגמה? התוצאה לא תישמר."
      : "לצאת מהמבחן המלא? יישמרו רק החלקים שכבר הסתיימו.";
    if (!window.confirm(question)) return false;
    state.exam = null;
  } else if (state.mode === "test") {
    const answered = state.answers.filter((answer) => answer !== null).length;
    if (answered && !window.confirm("לצאת באמצע? התשובות בסבב הזה לא יישמרו.")) return false;
  }
  clearTimers();
  setTimeTrack(false);
  return true;
}

/* ---------- Tai ---------- */

function tai(pose, text, { size = "l", extra = "" } = {}) {
  return `
    <div class="tai tai-${size} ${extra}">
      <img class="tai-img" src="assets/tai/${pose}.svg" alt="" />
      <div class="tai-bubble" role="note">
        <span class="tai-name">טיי</span>
        <p class="tai-text">${text}</p>
      </div>
    </div>
  `;
}

function homeSuggestion(history) {
  const practice = history.filter(isPracticeRow);
  if (!practice.length) {
    return { text: "היי, אני טיי. נתחיל בקטגוריה אחת: עשר שאלות, בלי לחץ.", sectionId: SECTIONS[1]?.id || SECTIONS[0].id };
  }
  const today = new Date().toDateString();
  const todayCount = practice.filter((row) => new Date(row.at).toDateString() === today).length;
  const untried = SECTIONS.find((section) => !practice.some((row) => row.sectionId === section.id));
  if (todayCount >= 4) {
    return { text: `כבר ${todayCount} סבבים היום. עוד אחד, ואז הפסקה קטנה?`, sectionId: null };
  }
  if (untried) {
    return { text: `עוד לא ניסית את „${untried.title}”. אולי היום?`, sectionId: untried.id };
  }
  const weakest = SECTIONS
    .map((section) => ({ section, best: sectionBest(section.id, practice) }))
    .sort((a, b) => a.best.percent - b.best.percent)[0];
  return {
    text: `השיא שלך ב„${weakest.section.title}” הוא ${weakest.best.percent}%. נשפר אותו?`,
    sectionId: weakest.section.id,
  };
}

function resultMessage({ percent, prevBest, skipped, total }) {
  if (prevBest !== null && percent > prevBest) {
    return { pose: "cheer", text: `שיא חדש! ${prevBest}% ← ${percent}%. ככה נראית התקדמות.` };
  }
  if (percent >= 85) {
    return {
      pose: "cheer",
      text: state.level === "easy" ? "מדויק מאוד. אולי הגיע הזמן לרמה 2?" : "מדויק מאוד. ככה מגיעים למבחן.",
    };
  }
  if (percent >= PASS_PERCENT) return { pose: "cheer", text: "יפה. עוד סבב אחד ואפשר לנוח." };
  if (skipped > total / 3) {
    return { pose: "think", text: "הרבה שאלות נשארו פתוחות. כדאי לא להיתקע על אחת: מדלגים וחוזרים." };
  }
  return { pose: "think", text: "לא נורא. ההסברים מחכים בשאלות האדומות למטה." };
}

/* ---------- global listeners ---------- */

homeBtn.addEventListener("click", () => {
  if (confirmLeave()) showEntry();
});

nav.addEventListener("click", (event) => {
  const button = event.target.closest("[data-nav]");
  if (!button || !confirmLeave()) return;
  const target = button.dataset.nav;
  if (target === "home") showHome();
  if (target === "exam") showExamIntro();
  if (target === "progress") showProgress();
  if (target === "profiles") showMe();
});

window.addEventListener("beforeunload", (event) => {
  if (state.mode === "test" || state.exam) {
    event.preventDefault();
    event.returnValue = "";
  }
});

// Keyboard: 1–8 or א–ח pick an answer, arrows move between questions, Enter continues.
document.addEventListener("keydown", (event) => {
  if (state.mode !== "test" && state.mode !== "examples") return;
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.target.closest?.("input, textarea, select")) return;

  const buttons = [...app.querySelectorAll("[data-choice]")];
  let index = -1;
  if (/^[1-8]$/.test(event.key)) index = Number(event.key) - 1;
  else if (CHOICE_LETTERS.includes(event.key)) index = CHOICE_LETTERS.indexOf(event.key);
  if (index >= 0 && buttons[index] && !buttons[index].disabled) {
    event.preventDefault();
    buttons[index].click();
    return;
  }

  if (state.mode === "test") {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveTest(1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      moveTest(-1);
    }
  }

  if (state.mode === "examples" && event.key === "Enter" && !event.target.closest?.("button")) {
    const next = document.getElementById("example-next");
    if (next && !next.hidden) {
      event.preventDefault();
      next.click();
    }
  }
});

/* ---------- accounts ---------- */

// Sign-in is on once firebase-config.js has a project. Without it the site runs in local mode.
const AUTH_ENABLED = Boolean(window.FIREBASE_CONFIG?.apiKey);
const AUTH_TIMEOUT_MS = 8000;
const account = { ready: !AUTH_ENABLED, failed: false, user: null, view: "signin" };

const AUTH_ERRORS = {
  "auth/email-already-in-use": "כבר יש חשבון עם המייל הזה. אפשר להתחבר, או לאפס את הסיסמה.",
  "auth/invalid-email": "כתובת המייל לא תקינה.",
  "auth/missing-email": "צריך כתובת מייל.",
  "auth/weak-password": "הסיסמה חלשה מדי. לפחות 8 תווים.",
  "auth/missing-password": "צריך סיסמה.",
  "auth/invalid-credential": "המייל או הסיסמה לא נכונים.",
  "auth/wrong-password": "המייל או הסיסמה לא נכונים.",
  "auth/user-not-found": "המייל או הסיסמה לא נכונים.",
  "auth/user-disabled": "החשבון הזה הושבת.",
  "auth/too-many-requests": "יותר מדי ניסיונות. כדאי לחכות כמה דקות ולנסות שוב.",
  "auth/network-request-failed": "אין חיבור לאינטרנט. בדקי את החיבור ונסי שוב.",
  "auth/unauthorized-domain": "הכתובת הזו לא מאושרת להתחברות. צריך להוסיף אותה ב־Firebase תחת Authorized domains.",
  "auth/operation-not-allowed": "שיטת ההתחברות הזו עוד לא הופעלה ב־Firebase.",
  "auth/account-exists-with-different-credential": "המייל הזה כבר רשום בשיטת התחברות אחרת.",
};
const SILENT_AUTH_ERRORS = new Set(["auth/popup-closed-by-user", "auth/cancelled-popup-request"]);

function authErrorText(error) {
  if (!error) return "";
  if (SILENT_AUTH_ERRORS.has(error.code)) return "";
  return AUTH_ERRORS[error.code] || "משהו השתבש. נסי שוב.";
}

window.onAuthChange = (user) => {
  account.ready = true;
  account.failed = false;
  account.user = user;
  if (user && user.verified) upsertAccountProfile(user);
  else clearActiveProfile();
  // Never pull someone out of a question screen, a running exam or the demo.
  if (FOCUS_MODES.has(state.mode) || state.exam) return;
  showEntry();
};

// Where to land when there's no screen to go back to.
function showEntry() {
  if (!AUTH_ENABLED) {
    if (getActiveProfile()) showHome();
    else showWelcome();
    return;
  }
  if (!account.ready) {
    showLoading();
    return;
  }
  if (account.user && !account.user.verified) {
    showVerify();
    return;
  }
  if (account.user && getActiveProfile()) {
    showHome();
    return;
  }
  showWelcome();
}

function showLoading() {
  setScreen("welcome");
  setTimeTrack(false);
  setTopSide("");
  app.innerHTML = `<section class="loading-screen" aria-busy="true">${tai("sleep", "רגע, בודקת מי כאן…", { size: "s" })}</section>`;
}

function googleMark() {
  return `<svg class="g-mark" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
}

function showWelcome(view = account.view) {
  clearTimers();
  state.exam = null;
  account.view = view;
  setScreen("welcome");
  setTimeTrack(false);
  setTopSide("");

  app.innerHTML = `
    <section class="page-head welcome-head">
      <div class="greet">
        <h1>מתאמנים בשקט.</h1>
        <p class="greet-sub">תרגול קוגניטיבי לפי נושאים, עם שעון ו<em>מעקב</em> התקדמות.</p>
      </div>
      ${tai("pencil", "היי, אני טיי. נכנסים לחשבון, או מנסים קודם מבחן לדוגמה בלי הרשמה.", { size: "s" })}
    </section>

    <div class="welcome-grid">
      <section class="sheet auth-card" id="auth-card">${authCardHtml(view)}</section>
      ${demoCardHtml()}
    </div>
  `;
  bindAuthCard();
  document.getElementById("demo-btn").addEventListener("click", showDemoIntro);
}

function authCardHtml(view) {
  const failed = !AUTH_ENABLED
    ? `<p class="auth-note setup-note" role="note">ההתחברות עוד לא מחוברת ל־Firebase, אז הכפתורים עדיין לא פעילים. בינתיים אפשר להמשיך עם פרופיל מקומי.</p>`
    : account.failed || !window.Auth
      ? `<p class="auth-error" role="alert">שירות ההתחברות לא נטען. בדקי את החיבור לאינטרנט ורענני את הדף.</p>`
      : "";

  if (view === "reset") {
    return `
      <h2>איפוס סיסמה</h2>
      <p class="muted">נשלח קישור לאיפוס לכתובת המייל של החשבון.</p>
      ${failed}
      <form class="auth-form" id="auth-form" data-view="reset" novalidate>
        <label class="field"><span>מייל</span><input type="email" name="email" autocomplete="email" dir="ltr" required /></label>
        <p class="auth-error" id="auth-error" role="alert" hidden></p>
        <p class="auth-ok" id="auth-ok" role="status" hidden></p>
        <button type="submit" class="primary wide">שליחת קישור</button>
      </form>
      <button type="button" class="link-btn" data-auth-view="signin">חזרה להתחברות</button>
    `;
  }

  const signup = view === "signup";
  return `
    <div class="auth-tabs" role="tablist">
      <button type="button" role="tab" class="${signup ? "" : "active"}" aria-selected="${!signup}" data-auth-view="signin">התחברות</button>
      <button type="button" role="tab" class="${signup ? "active" : ""}" aria-selected="${signup}" data-auth-view="signup">הרשמה</button>
    </div>
    ${failed}
    <button type="button" class="google-btn" id="google-btn">${googleMark()}<span>${signup ? "הרשמה עם Google" : "התחברות עם Google"}</span></button>
    <div class="or-line"><span>או עם מייל</span></div>
    <form class="auth-form" id="auth-form" data-view="${view}" novalidate>
      ${signup ? `<label class="field"><span>שם מלא</span><input name="name" autocomplete="name" maxlength="40" placeholder="שם פרטי ושם משפחה" required /></label>` : ""}
      <label class="field"><span>מייל</span><input type="email" name="email" autocomplete="email" dir="ltr" required /></label>
      <label class="field"><span>סיסמה</span><input type="password" name="password" autocomplete="${signup ? "new-password" : "current-password"}" dir="ltr" minlength="${signup ? 8 : 1}" required />${signup ? `<small>לפחות 8 תווים</small>` : ""}</label>
      <p class="auth-error" id="auth-error" role="alert" hidden></p>
      <button type="submit" class="primary wide">${signup ? "יצירת חשבון" : "כניסה"}</button>
    </form>
    ${signup
      ? `<p class="auth-note">אחרי ההרשמה נשלח קישור אימות למייל. מתחילים לתרגל אחרי שהכתובת מאומתת.</p>`
      : `<button type="button" class="link-btn" data-auth-view="reset">שכחתי סיסמה</button>`}
    ${AUTH_ENABLED ? "" : `<button type="button" class="ghost" id="local-btn">המשך עם פרופיל מקומי</button>`}
  `;
}

function bindAuthCard() {
  const card = document.getElementById("auth-card");
  card.querySelectorAll("[data-auth-view]").forEach((button) => {
    button.addEventListener("click", () => {
      account.view = button.dataset.authView;
      card.innerHTML = authCardHtml(account.view);
      bindAuthCard();
      card.querySelector("input")?.focus();
    });
  });

  document.getElementById("local-btn")?.addEventListener("click", showProfiles);

  document.getElementById("google-btn")?.addEventListener("click", (event) => {
    runAuth(event.currentTarget, () => window.Auth.google());
  });

  const form = document.getElementById("auth-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const email = String(data.email || "").trim();
    const view = form.dataset.view;
    const submit = form.querySelector("[type=submit]");

    if (view === "reset") {
      if (!email) return showAuthError("צריך כתובת מייל.");
      runAuth(submit, async () => {
        await window.Auth.resetPassword(email);
        // Same answer whether or not the address has an account.
        const ok = document.getElementById("auth-ok");
        ok.hidden = false;
        ok.textContent = "אם יש חשבון עם המייל הזה, שלחנו אליו קישור לאיפוס.";
      });
      return;
    }

    if (view === "signup") {
      const name = String(data.name || "").trim().replace(/\s+/g, " ");
      if (name.split(" ").length < 2 || name.length < 4) return showAuthError("נא לכתוב שם מלא: שם פרטי ושם משפחה.");
      if (!email) return showAuthError("צריך כתובת מייל.");
      if (String(data.password || "").length < 8) return showAuthError("הסיסמה צריכה לפחות 8 תווים.");
      runAuth(submit, () => window.Auth.signUp(name, email, data.password));
      return;
    }

    if (!email || !data.password) return showAuthError("צריך מייל וסיסמה.");
    runAuth(submit, () => window.Auth.signIn(email, data.password));
  });
}

function showAuthError(text) {
  const box = document.getElementById("auth-error");
  if (!box) return;
  box.hidden = !text;
  box.textContent = text || "";
}

async function runAuth(button, action) {
  if (!window.Auth) {
    showAuthError(AUTH_ENABLED
      ? "שירות ההתחברות לא נטען. רענני את הדף ונסי שוב."
      : "ההתחברות תעבוד אחרי שממלאים את פרטי פרויקט ה־Firebase בקובץ firebase-config.js.");
    return;
  }
  showAuthError("");
  button.disabled = true;
  button.classList.add("busy");
  try {
    await action();
  } catch (error) {
    showAuthError(authErrorText(error));
  } finally {
    if (button.isConnected) {
      button.disabled = false;
      button.classList.remove("busy");
    }
  }
}

function showVerify() {
  clearTimers();
  setScreen("welcome");
  setTimeTrack(false);
  setTopSide("");
  const email = account.user?.email || "";
  app.innerHTML = `
    <section class="sheet verify-card">
      ${tai("think", "עוד צעד קטן: אימות המייל. ככה רק את נכנסת לחשבון שלך.", { size: "s" })}
      <h1>בדקי את המייל</h1>
      <p>שלחנו קישור אימות אל <bdi class="mono">${escapeXml(email)}</bdi>. לוחצים על הקישור במייל, וחוזרים לכאן.</p>
      <p class="muted">לא הגיע? כדאי להציץ גם בתיקיית הספאם.</p>
      <p class="auth-error" id="auth-error" role="alert" hidden></p>
      <p class="auth-ok" id="auth-ok" role="status" hidden></p>
      <div class="actions">
        <button type="button" class="primary" id="verified-btn">אימתתי, להמשיך</button>
        <button type="button" class="ghost" id="resend-btn">שליחה חוזרת</button>
        <button type="button" class="link-btn" id="signout-btn">יציאה</button>
      </div>
    </section>
  `;

  document.getElementById("verified-btn").addEventListener("click", (event) => {
    runAuth(event.currentTarget, async () => {
      const user = await window.Auth.refresh();
      if (!user?.verified) showAuthError("המייל עוד לא אומת. לוחצים על הקישור שבמייל ומנסים שוב.");
    });
  });
  document.getElementById("resend-btn").addEventListener("click", (event) => {
    const button = event.currentTarget;
    runAuth(button, async () => {
      await window.Auth.resendVerification();
      const ok = document.getElementById("auth-ok");
      ok.hidden = false;
      ok.textContent = "שלחנו שוב. הקישור הקודם כבר לא בתוקף.";
    }).then(() => {
      // A short pause between resends.
      button.disabled = true;
      setTimeout(() => { if (button.isConnected) button.disabled = false; }, 30000);
    });
  });
  document.getElementById("signout-btn").addEventListener("click", () => window.Auth?.signOut());
}

function showAccount() {
  const profile = getActiveProfile();
  if (!AUTH_ENABLED || !profile || !account.user) {
    showEntry();
    return;
  }
  clearTimers();
  state.exam = null;
  setScreen("profiles");
  setTimeTrack(false);
  setProfileTop();
  const rounds = loadHistory().filter((row) => row.kind !== "exam-part");
  const exams = rounds.filter((row) => row.kind === "exam");

  app.innerHTML = `
    <section class="page-head profiles-head">
      <div>
        <h1>החשבון שלי</h1>
        <p class="muted">ההיסטוריה והגרפים נשמרים בדפדפן הזה.</p>
      </div>
      ${tai("cheer", rounds.length ? `${rounds.length} סבבים עד עכשיו. כל סבב נחשב.` : "חשבון חדש, דף חדש. נתחיל?", { size: "s" })}
    </section>

    <div class="badges">
      <div class="id-badge active account-badge">
        <div class="id-main">
          <span class="id-band">
            <span class="id-hole" aria-hidden="true"></span>
            <span>כרטיס מתרגלת</span>
            <span class="mono">#${profile.id.slice(-4).toUpperCase()}</span>
          </span>
          <span class="id-body">
            <span class="id-avatar">${escapeXml(profile.name.trim().charAt(0) || "?")}</span>
            <span class="id-info">
              <strong>${escapeXml(profile.name)}</strong>
              <span><bdi>${escapeXml(profile.email)}</bdi></span>
            </span>
            <span class="id-tag">${account.user.provider === "google" ? "Google" : "מייל מאומת"}</span>
          </span>
        </div>
      </div>
    </div>

    <dl class="account-facts">
      <div><dt>סבבי תרגול</dt><dd class="mono">${rounds.length - exams.length}</dd></div>
      <div><dt>מבחנים מלאים</dt><dd class="mono">${exams.length}</dd></div>
      <div><dt>תרגול אחרון</dt><dd>${rounds.length ? formatShortDate(rounds[rounds.length - 1].at) : "—"}</dd></div>
    </dl>

    <div class="actions">
      <button type="button" class="ghost" id="signout-btn">התנתקות</button>
    </div>
  `;
  document.getElementById("signout-btn").addEventListener("click", () => {
    if (window.confirm("להתנתק מהחשבון?")) window.Auth?.signOut();
  });
}

/* ---------- sample exam (no sign-up) ---------- */

const DEMO_PER_SECTION = 5;

// The same questions every time: level 1, spread evenly over each bank.
function demoQuestions(sectionId) {
  const seen = new Set();
  const pool = [];
  questionsForLevel(sectionId, "easy").forEach((question) => {
    const finger = questionFingerprint(sectionId, question);
    if (seen.has(finger)) return;
    seen.add(finger);
    pool.push(question);
  });
  const count = Math.min(DEMO_PER_SECTION, pool.length);
  const step = pool.length / count;
  return Array.from({ length: count }, (_, i) => pool[Math.floor(i * step)]);
}

function demoSeconds(sectionId) {
  const full = EXAM_SECONDS[sectionId] || DEFAULT_TEST_SECONDS;
  return Math.max(30, Math.round((full * DEMO_PER_SECTION) / DRAW.exam.test / 5) * 5);
}

function demoCardHtml() {
  const total = SECTIONS.reduce((sum, section) => sum + demoSeconds(section.id), 0);
  return `
    <section class="sheet demo-card">
      <p class="kicker">בלי הרשמה</p>
      <h2>מבחן לדוגמה</h2>
      <p class="muted">${SECTIONS.length} נושאים · ${DEMO_PER_SECTION} שאלות קבועות בכל נושא · כ־${Math.round(total / 60)} דקות.</p>
      <p class="muted">טעימה מכל החלקים, עם שעון כמו במבחן. התוצאה לא נשמרת.</p>
      <button type="button" class="primary" id="demo-btn">למבחן לדוגמה</button>
    </section>
  `;
}

function showDemoIntro() {
  clearTimers();
  state.exam = null;
  setScreen("exam-intro");
  setTimeTrack(false);
  setTopSide("");
  const total = SECTIONS.reduce((sum, section) => sum + demoSeconds(section.id), 0);
  app.innerHTML = `
    <button type="button" class="back-link" id="back-entry">→ חזרה</button>
    <section class="sheet exam-intro">
      <p class="kicker">בלי הרשמה</p>
      <h1>מבחן לדוגמה</h1>
      <p class="muted">כל הנושאים ברצף, ${DEMO_PER_SECTION} שאלות בכל אחד, ברמה 1. השאלות קבועות, כך שאפשר לחזור ולהשוות. כל חלק עם שעון משלו.</p>
      <ol class="exam-steps">
        ${SECTIONS.map((section, index) => `
          <li>
            <span class="mono step-num">${String(index + 1).padStart(2, "0")}</span>
            <span class="step-title">${section.title}</span>
            <span class="step-meta"><span class="mono">${DEMO_PER_SECTION}</span> שאלות</span>
            <span class="mono step-time">${formatClock(demoSeconds(section.id))}</span>
          </li>
        `).join("")}
        <li class="total">
          <span></span>
          <span class="step-title">סה״כ</span>
          <span class="step-meta"><span class="mono">${DEMO_PER_SECTION * SECTIONS.length}</span> שאלות</span>
          <span class="mono step-time">${formatClock(total)}</span>
        </li>
      </ol>
      <div class="actions">
        <button type="button" class="primary" id="start-demo">להתחיל</button>
      </div>
    </section>
  `;
  document.getElementById("start-demo").addEventListener("click", startDemoExam);
  document.getElementById("back-entry").addEventListener("click", () => (getActiveProfile() ? showHome() : showEntry()));
}

function startDemoExam() {
  state.level = "easy";
  state.exam = {
    level: "easy",
    demo: true,
    index: 0,
    sectionIds: SECTIONS.map((section) => section.id),
    results: [],
  };
  beginExamSection();
}

function finishDemoExam() {
  const exam = state.exam;
  clearTimers();
  setTimeTrack(false);
  const totalCorrect = exam.results.reduce((sum, row) => sum + row.correct, 0);
  const totalQuestions = exam.results.reduce((sum, row) => sum + row.total, 0);
  const totalSeconds = exam.results.reduce((sum, row) => sum + (row.seconds || 0), 0);
  const percent = totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  state.exam = null;
  setScreen("exam-results");
  setTopSide("");
  const signedIn = Boolean(getActiveProfile());
  const weakest = exam.results.slice().sort((a, b) => a.percent - b.percent)[0];
  const weakTitle = SECTIONS.find((section) => section.id === weakest?.sectionId)?.title;
  const text = percent >= PASS_PERCENT
    ? "פתיחה יפה. עם חשבון אפשר לתרגל כל נושא לעומק ולראות גרף התקדמות."
    : `טעימה ראשונה. ${weakTitle ? `הכי כדאי להתחיל מ„${weakTitle}”.` : ""} עם חשבון שומרים כל סבב.`;

  app.innerHTML = `
    <section class="results-top">
      <div class="results-hero">
        <h1 class="done-title">סיימת.</h1>
        <p class="done-sub">מבחן לדוגמה · <span class="mono">${totalCorrect}/${totalQuestions}</span> נכונות</p>
        ${tai(percent >= PASS_PERCENT ? "cheer" : "think", text, { size: "s" })}
        <div class="actions">
          ${signedIn
            ? `<button type="button" class="primary" id="demo-home">לתרגול לפי נושאים</button>`
            : `<button type="button" class="primary" id="demo-signup">${AUTH_ENABLED ? "להירשם ולשמור התקדמות" : "ליצור פרופיל ולהתאמן"}</button>`}
          <button type="button" class="ghost" id="demo-again">לעשות שוב</button>
        </div>
      </div>
      ${receiptHtml({
        title: "מבחן לדוגמה",
        rows: exam.results.map((row) => [
          SECTIONS.find((section) => section.id === row.sectionId)?.title || row.sectionId,
          `${row.correct}/${row.total}`,
        ]).concat([["זמן כולל", formatClock(totalSeconds)]]),
        total: `${percent}%`,
        stamp: percent >= PASS_PERCENT ? "עבר!" : null,
      })}
    </section>
  `;
  document.getElementById("demo-again").addEventListener("click", showDemoIntro);
  document.getElementById("demo-home")?.addEventListener("click", showHome);
  document.getElementById("demo-signup")?.addEventListener("click", () => {
    if (AUTH_ENABLED) showWelcome("signup");
    else showProfiles();
  });
}

/* ---------- profiles ---------- */

function showProfiles() {
  clearTimers();
  state.exam = null;
  setScreen("profiles");
  setTimeTrack(false);
  setTopSide("");
  const profiles = listProfiles();
  const active = getActiveProfile();

  app.innerHTML = `
    <section class="page-head profiles-head">
      <div>
        <h1>מי מתרגלת היום?</h1>
        <p class="muted">כל פרופיל שומר היסטוריה וגרפים משלו, רק במכשיר הזה.</p>
      </div>
      ${tai("pencil", profiles.length ? "בוחרים כרטיס, ואני זוכרת איפה עצרנו." : "היי, אני טיי. איך לקרוא לך?", { size: "s" })}
    </section>

    ${profiles.length ? `<div class="badges">${profiles.map((profile) => idBadge(profile, active)).join("")}</div>` : ""}

    <form class="new-profile" id="profile-form" autocomplete="off">
      <label for="profile-name">${profiles.length ? "פרופיל חדש" : "השם שלך"}</label>
      <div class="new-profile-row">
        <input id="profile-name" name="name" maxlength="24" placeholder="לדוגמה: נועה" required />
        <button type="submit" class="primary">יצירה</button>
      </div>
    </form>

    ${active ? "" : `<div class="welcome-grid single">${demoCardHtml()}</div>`}

    <div class="actions">
      <button type="button" class="link-btn" id="to-welcome">למסך ההתחברות וההרשמה</button>
    </div>
  `;
  document.getElementById("to-welcome").addEventListener("click", () => {
    clearActiveProfile();
    showWelcome();
  });
  document.getElementById("demo-btn")?.addEventListener("click", showDemoIntro);

  app.querySelectorAll("[data-profile]").forEach((button) => {
    button.addEventListener("click", () => {
      setActiveProfile(button.dataset.profile);
      showHome();
    });
  });
  app.querySelectorAll("[data-delete-profile]").forEach((button) => {
    button.addEventListener("click", () => {
      const profile = profiles.find((item) => item.id === button.dataset.deleteProfile);
      if (!profile) return;
      if (!window.confirm(`למחוק את הפרופיל „${profile.name}” וכל ההיסטוריה שלו?`)) return;
      deleteProfile(profile.id);
      showProfiles();
    });
  });
  document.getElementById("profile-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("profile-name").value;
    if (createProfile(name)) showHome();
  });
  if (!profiles.length) document.getElementById("profile-name").focus();
}

function idBadge(profile, active) {
  const history = loadHistoryFor(profile.id);
  const rounds = history.filter((row) => row.kind !== "exam-part");
  const last = rounds[rounds.length - 1];
  const isActive = active?.id === profile.id;
  const serial = profile.id.slice(-4).toUpperCase();
  return `
    <div class="id-badge ${isActive ? "active" : ""}">
      <button type="button" class="id-main" data-profile="${profile.id}">
        <span class="id-band">
          <span class="id-hole" aria-hidden="true"></span>
          <span>כרטיס מתרגלת</span>
          <span class="mono">#${serial}</span>
        </span>
        <span class="id-body">
          <span class="id-avatar">${escapeXml(profile.name.trim().charAt(0) || "?")}</span>
          <span class="id-info">
            <strong>${escapeXml(profile.name)}</strong>
            <span>${rounds.length ? `${rounds.length} סבבים · אחרון ${formatShortDate(last.at)}` : "עוד בלי סבבים"}</span>
          </span>
          ${isActive ? `<span class="id-tag">פעילה</span>` : ""}
        </span>
      </button>
      <button type="button" class="id-delete" data-delete-profile="${profile.id}">מחיקה</button>
    </div>
  `;
}

/* ---------- home ---------- */

function showHome() {
  const profile = getActiveProfile();
  if (!profile) {
    showEntry();
    return;
  }

  clearTimers();
  state.sectionId = null;
  state.savedAttempt = false;
  state.exam = null;
  setScreen("home");
  setTimeTrack(false);
  setProfileTop();
  const history = loadHistory();
  const suggestion = homeSuggestion(history);
  const lastExam = [...history].reverse().find((row) => row.kind === "exam");
  const examSeconds = SECTIONS.reduce((sum, section) => sum + (EXAM_SECONDS[section.id] || DEFAULT_TEST_SECONDS), 0);
  const levelsDone = SECTIONS.reduce((sum, section) =>
    sum + LEVELS.filter((level) => sectionBest(section.id, history, level.id)).length, 0);

  app.innerHTML = `
    <section class="page-head home-head">
      <div class="greet">
        <h1>שלום, ${escapeXml(profile.name)}.</h1>
        <p class="greet-sub">על מה מתאמנים <em>היום</em>?</p>
      </div>
      ${tai("pencil", suggestion.text)}
    </section>

    <section class="exam-card">
      <div class="exam-card-copy">
        <p class="kicker">סימולציה</p>
        <h2>מבחן מלא</h2>
        <p class="muted">${SECTIONS.length} חלקים ברצף · כ־${Math.round(examSeconds / 60)} דקות${lastExam ? ` · אחרון <span class="mono">${lastExam.percent}%</span>` : ""}</p>
      </div>
      <button type="button" class="primary" id="exam-btn">להתחיל מבחן</button>
    </section>

    <div class="row-head">
      <h2 class="h-sec">קטגוריות</h2>
      <span class="muted"><span class="mono">${levelsDone}/${SECTIONS.length * LEVELS.length}</span> רמות תורגלו</span>
    </div>
    <div class="cat-grid">
      ${SECTIONS.map((section, index) => categoryCard(section, index, history, suggestion.sectionId)).join("")}
      <aside class="sticky" aria-label="טיפ">
        <span class="sticky-tape" aria-hidden="true"></span>
        <span class="sticky-label">טיפ</span>
        <p>${pickTip()}</p>
      </aside>
    </div>
  `;

  app.querySelectorAll("[data-section]").forEach((button) => {
    button.addEventListener("click", () => showSectionLevels(button.dataset.section));
  });
  document.getElementById("exam-btn").addEventListener("click", showExamIntro);
}

function categoryCard(section, index, history, suggestedId) {
  const done = LEVELS.some((level) => sectionBest(section.id, history, level.id));
  const pills = LEVELS.map((level) => {
    const best = sectionBest(section.id, history, level.id);
    return `
      <span class="lvl-pill ${best ? "done" : ""}" title="${level.title}${best ? ` · שיא ${best.percent}%` : " · עוד לא תורגל"}">
        ${levelBarsHtml(level.bars)}
        <span>${level.title}</span>
        ${best ? `<span class="mono">${best.percent}%</span>` : ""}
      </span>
    `;
  }).join("");
  return `
    <button type="button" class="cat-card ${done ? "done" : ""}" data-section="${section.id}">
      <span class="cat-band">
        <span class="cat-num">${String(index + 1).padStart(2, "0")}</span>
        <img class="cat-icon" src="assets/icons/${section.id}.svg" alt="" />
      </span>
      <span class="cat-body">
        ${section.id === suggestedId ? `<span class="cat-flag">הצעה להיום</span>` : ""}
        <strong class="cat-title">${section.title}</strong>
        <span class="cat-blurb">${section.blurb}</span>
        <span class="cat-levels">${pills}</span>
      </span>
    </button>
  `;
}

/* ---------- level picker ---------- */

function showSectionLevels(sectionId) {
  clearTimers();
  state.sectionId = sectionId;
  state.exam = null;
  setScreen("levels");
  setTimeTrack(false);
  setProfileTop();
  const section = currentSection();
  const index = SECTIONS.indexOf(section);
  const history = loadHistory();
  const practicedBefore = sectionAttempts(section.id, history) > 0;

  app.innerHTML = `
    <button type="button" class="back-link" id="back-home">→ כל הקטגוריות</button>
    <section class="levels-head">
      <img class="levels-icon" src="assets/icons/${section.id}.svg" alt="" />
      <div>
        <p class="kicker">קטגוריה ${String(index + 1).padStart(2, "0")}</p>
        <h1>${section.title}</h1>
        <p class="muted">${section.blurb}</p>
      </div>
    </section>

    <div class="level-cards">
      ${LEVELS.map((level) => {
        const best = sectionBest(section.id, history, level.id);
        const latest = sectionLatest(section.id, history, level.id);
        const attempts = sectionAttempts(section.id, history, level.id);
        const draw = DRAW[level.id] || DRAW.hard;
        return `
          <button type="button" class="level-card ${best ? "done" : ""}" data-level="${level.id}">
            <span class="level-card-top">${levelBarsHtml(level.bars, level.title)}<strong>${level.title}</strong></span>
            <span class="level-meta"><span class="mono">${draw.test}</span> שאלות · <span class="mono">${formatClock(sectionSeconds(section, level.id))}</span> דקות</span>
            <span class="level-stats">${best
              ? `שיא <b class="mono">${best.percent}%</b> · אחרון <b class="mono">${latest.percent}%</b> · ${attempts} סבבים`
              : "עוד לא תרגלת ברמה הזו"}</span>
            <span class="level-go">להתחיל ←</span>
          </button>
        `;
      }).join("")}
    </div>

    ${practicedBefore ? `
      <label class="check">
        <input type="checkbox" id="skip-examples" />
        <span>לדלג על הדוגמאות ולעבור ישר לשאלות</span>
      </label>
    ` : ""}
    ${section.hasManual ? `<p class="note">בקטגוריה הזו קוראים קודם מסמך חוקים. הוא נשאר פתוח לעיון גם בזמן השאלות.</p>` : ""}
  `;

  app.querySelectorAll("[data-level]").forEach((button) => {
    button.addEventListener("click", () => {
      const skip = document.getElementById("skip-examples")?.checked || false;
      openSection(sectionId, button.dataset.level, { skipExamples: skip });
    });
  });
  document.getElementById("back-home").addEventListener("click", showHome);
}

/* ---------- full exam ---------- */

function showExamIntro() {
  clearTimers();
  state.exam = null;
  setScreen("exam-intro");
  setTimeTrack(false);
  setProfileTop();
  const totalSeconds = SECTIONS.reduce((sum, section) => sum + (EXAM_SECONDS[section.id] || DEFAULT_TEST_SECONDS), 0);
  const exams = loadHistory().filter((row) => row.kind === "exam");
  app.innerHTML = `
    <button type="button" class="back-link" id="back-home">→ חזרה</button>
    <section class="sheet exam-intro">
      <p class="kicker">סימולציה</p>
      <h1>מבחן מלא</h1>
      <p class="muted">כל הקטגוריות ברצף, בלי דוגמאות. כל חלק עם שעון משלו, ובסוף סיכום. בחרי רמה כדי להתחיל.</p>
      <ol class="exam-steps">
        ${SECTIONS.map((section, index) => `
          <li>
            <span class="mono step-num">${String(index + 1).padStart(2, "0")}</span>
            <span class="step-title">${section.title}</span>
            <span class="step-meta"><span class="mono">${DRAW.exam.test}</span> שאלות</span>
            <span class="mono step-time">${formatClock(EXAM_SECONDS[section.id] || DEFAULT_TEST_SECONDS)}</span>
          </li>
        `).join("")}
        <li class="total">
          <span></span>
          <span class="step-title">סה״כ</span>
          <span class="step-meta"><span class="mono">${DRAW.exam.test * SECTIONS.length}</span> שאלות</span>
          <span class="mono step-time">${formatClock(totalSeconds)}</span>
        </li>
      </ol>
      <div class="level-cards exam-levels">
        ${LEVELS.map((level) => {
          const rows = exams.filter((row) => examRowLevel(row) === level.id);
          const best = rows.reduce((top, row) => (!top || row.percent > top.percent ? row : top), null);
          const latest = rows[rows.length - 1];
          return `
            <button type="button" class="level-card ${best ? "done" : ""}" data-exam-level="${level.id}">
              <span class="level-card-top">${levelBarsHtml(level.bars, level.title)}<strong>מבחן מלא · ${level.title}</strong></span>
              <span class="level-stats">${best
                ? `שיא <b class="mono">${best.percent}%</b> · אחרון <b class="mono">${latest.percent}%</b> · ${rows.length} מבחנים`
                : "עוד לא עשית מבחן ברמה הזו"}</span>
              <span class="level-go">להתחיל ←</span>
            </button>
          `;
        }).join("")}
      </div>
    </section>
  `;
  app.querySelectorAll("[data-exam-level]").forEach((button) => {
    button.addEventListener("click", () => startExam(button.dataset.examLevel));
  });
  document.getElementById("back-home").addEventListener("click", showHome);
}

// Exams saved before the level choice existed were all level 2.
function examRowLevel(row) {
  return row.level === "easy" ? "easy" : "hard";
}

function startExam(level = "hard") {
  const examLevel = level === "easy" ? "easy" : "hard";
  state.level = examLevel;
  state.exam = {
    level: examLevel,
    index: 0,
    sectionIds: SECTIONS.map((section) => section.id),
    results: [],
  };
  beginExamSection();
}

function beginExamSection() {
  const exam = state.exam;
  if (!exam) return;
  if (exam.index >= exam.sectionIds.length) {
    finishExam();
    return;
  }
  const sectionId = exam.sectionIds[exam.index];
  state.sectionId = sectionId;
  state.level = exam.level;
  state.manualOpen = false;
  state.savedAttempt = false;
  state.session = exam.demo
    ? { examples: [], test: demoQuestions(sectionId) }
    : drawSessionQuestions(sectionId, exam.level, "exam");
  const section = currentSection();
  if (section?.hasManual) {
    renderExamManual();
    return;
  }
  renderExamGate();
}

function examStrip(currentDone = false) {
  const exam = state.exam;
  if (!exam) return "";
  const doneUntil = currentDone ? exam.index + 1 : exam.index;
  return `
    <ol class="exam-strip" aria-label="התקדמות במבחן">
      ${exam.sectionIds.map((id, index) => {
        const cls = index < doneUntil ? "done" : index === exam.index ? "now" : "";
        const title = SECTIONS.find((section) => section.id === id)?.title || id;
        return `<li class="${cls}" title="${title}">${index + 1}</li>`;
      }).join("")}
    </ol>
  `;
}

function renderExamManual() {
  setScreen("manual");
  setTimeTrack(false);
  focusBar({ count: "קריאת מסמך" });
  app.innerHTML = `
    <section class="q-screen">
      ${examStrip()}
      <p class="q-instruction">במבחן המלא קוראים את המסמך ועוברים ישר לשעון, בלי דוגמאות. המסמך יישאר זמין בזמן השאלות.</p>
      ${renderNabiyaManual()}
      <div class="q-footer">
        <span></span>
        <button type="button" class="primary" id="exam-manual-next">המשך לחלק המתוזמן</button>
      </div>
    </section>
  `;
  document.getElementById("exam-manual-next").addEventListener("click", renderExamGate);
}

function renderExamGate() {
  const section = currentSection();
  const exam = state.exam;
  const count = testQuestions().length;
  setScreen("exam-gate");
  setTimeTrack(false);
  focusBar();
  app.innerHTML = `
    <section class="sheet gate-card">
      ${examStrip()}
      <p class="kicker">חלק ${exam.index + 1} מתוך ${exam.sectionIds.length}</p>
      <h1>${section.title}</h1>
      <p class="muted">${section.instruction}</p>
      <dl class="gate-meta">
        <div><dt>שאלות</dt><dd class="mono">${count}</dd></div>
        <div><dt>זמן</dt><dd class="mono">${formatClock(sectionSeconds(section))}</dd></div>
        <div><dt>רמה</dt><dd>${levelBadge()}</dd></div>
      </dl>
      <button type="button" class="primary wide" id="start-test">להתחיל · השעון רץ</button>
    </section>
  `;
  document.getElementById("start-test").addEventListener("click", startTest);
}

function finishExam() {
  const exam = state.exam;
  if (exam.demo) {
    finishDemoExam();
    return;
  }
  clearTimers();
  setTimeTrack(false);
  const totalCorrect = exam.results.reduce((sum, row) => sum + row.correct, 0);
  const totalQuestions = exam.results.reduce((sum, row) => sum + row.total, 0);
  const totalSeconds = exam.results.reduce((sum, row) => sum + (row.seconds || 0), 0);
  const percent = totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  const history = loadHistory();
  const previous = history.filter((row) => row.kind === "exam" && examRowLevel(row) === exam.level);
  const prevBest = previous.length ? Math.max(...previous.map((row) => row.percent)) : null;
  history.push({
    id: Date.now(),
    sectionId: "exam",
    kind: "exam",
    level: exam.level,
    correct: totalCorrect,
    answered: totalCorrect,
    total: totalQuestions,
    percent,
    seconds: totalSeconds,
    parts: exam.results,
    at: new Date().toISOString(),
  });
  saveHistory(history);
  state.exam = null;
  setScreen("exam-results");
  setProfileTop();

  const message = prevBest !== null && percent > prevBest
    ? { pose: "cheer", text: `שיא חדש במבחן המלא: ${percent}%. מגיע לך הפסקה.` }
    : percent >= PASS_PERCENT
      ? { pose: "cheer", text: "מבחן שלם, ברצף. זה בדיוק האימון שצריך." }
      : { pose: "think", text: "מבחן מלא זה מרתון. בקבלה רואים איפה כדאי להתאמן השבוע." };

  app.innerHTML = `
    <section class="results-top">
      <div class="results-hero">
        <h1 class="done-title">סיימת.</h1>
        <p class="done-sub">מבחן מלא · ${levelTitle(exam.level)} · <span class="mono">${totalCorrect}/${totalQuestions}</span> נכונות</p>
        ${tai(message.pose, message.text, { size: "s" })}
        <div class="actions">
          <button type="button" class="primary" id="progress-btn">גרפי התקדמות</button>
          <button type="button" class="ghost" id="back-home">לכל הקטגוריות</button>
        </div>
      </div>
      ${receiptHtml({
        title: `מבחן מלא · ${levelTitle(exam.level)}`,
        rows: exam.results.map((row) => [
          SECTIONS.find((section) => section.id === row.sectionId)?.title || row.sectionId,
          `${row.percent}%`,
        ]).concat([["זמן כולל", formatClock(totalSeconds)]]),
        total: `${percent}%`,
        stamp: percent >= PASS_PERCENT ? "עבר!" : null,
        note: prevBest !== null && percent > prevBest ? "שיא חדש" : null,
      })}
    </section>
  `;
  document.getElementById("back-home").addEventListener("click", showHome);
  document.getElementById("progress-btn").addEventListener("click", showProgress);
}

function receiptHtml({ title, rows, total, stamp = null, note = null }) {
  const now = new Date();
  const stampDate = now.toLocaleDateString("he-IL", { day: "2-digit", month: "2-digit", year: "2-digit" });
  const stampTime = now.toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" });
  return `
    <div class="receipt-wrap">
      <article class="receipt" aria-label="קבלה: ${title}">
        <header class="r-head">
          <strong>מחברת מעבדה</strong>
          <span>${title}</span>
          <span>${stampDate} · ${stampTime}</span>
        </header>
        <div class="r-sep"></div>
        ${rows.map(([label, value]) => `
          <div class="r-line"><span>${label}</span><span>${value}</span></div>
        `).join("")}
        <div class="r-sep"></div>
        <div class="r-line r-total"><span>ציון</span><span>${total}</span></div>
        <div class="barcode" aria-hidden="true"></div>
        <p class="r-foot">תודה שתרגלת · נתראה בסבב הבא</p>
        ${stamp ? `<span class="stamp">${stamp}</span>` : ""}
        ${note ? `<span class="hand-note">${note}</span>` : ""}
      </article>
    </div>
  `;
}

/* ---------- progress ---------- */

function showProgress() {
  clearTimers();
  setScreen("progress");
  setTimeTrack(false);
  setProfileTop();
  const history = loadHistory();
  const level = state.progressLevel === "hard" ? "hard" : "easy";
  const practice = history.filter((row) => isPracticeRow(row) && row.level === level);
  const exams = history.filter((row) => row.kind === "exam" && examRowLevel(row) === level);

  if (!history.some((row) => isPracticeRow(row) || row.kind === "exam")) {
    app.innerHTML = `
      <section class="empty">
        <img class="empty-tai" src="assets/tai/sleep.svg" alt="" />
        <h1>עוד לא תרגלת…</h1>
        <p class="muted">אחרי הסבב הראשון יופיעו כאן גרפים. טיי בינתיים נחה.</p>
        <button type="button" class="primary" id="go-start">להתחיל</button>
      </section>
    `;
    document.getElementById("go-start").addEventListener("click", showHome);
    return;
  }

  const rows = SECTIONS.map((section) => {
    const best = sectionBest(section.id, practice, level);
    const latest = sectionLatest(section.id, practice, level);
    const attempts = sectionAttempts(section.id, practice, level);
    return `
      <button type="button" class="cat-row ${best ? "" : "empty-row"}" data-section="${section.id}">
        <img src="assets/icons/${section.id}.svg" alt="" />
        <span class="cat-row-info">
          <strong>${section.title}</strong>
          <span>${best ? `אחרון ${latest.percent}% · ${attempts} סבבים` : "עוד לא תורגל ברמה הזו"}</span>
        </span>
        <span class="meter" aria-hidden="true"><i style="width:${best ? best.percent : 0}%"></i></span>
        <span class="mono cat-row-pct">${best ? `${best.percent}%` : "—"}</span>
      </button>
    `;
  }).join("");

  app.innerHTML = `
    <section class="page-head progress-head">
      <div>
        <h1>התקדמות</h1>
        <p class="muted"><span class="mono">${practice.length}</span> סבבים ב${levelTitle(level)}</p>
      </div>
      <div class="seg" role="group" aria-label="רמה">
        ${LEVELS.map((item) => `
          <button type="button" class="${level === item.id ? "active" : ""}" data-progress-level="${item.id}" aria-pressed="${level === item.id}">
            ${levelBarsHtml(item.bars, item.title)}<span>${item.title}</span>
          </button>
        `).join("")}
      </div>
    </section>

    <section class="chart-paper">
      <div class="row-head">
        <h2 class="h-sec">מגמה</h2>
        <span class="muted">${practice.length ? `${Math.min(practice.length, 14)} הסבבים האחרונים` : ""}</span>
      </div>
      ${practice.length ? renderLineChart(practice.slice(-14)) : `<p class="chart-empty">אין עדיין סבבים ב${levelTitle(level)}. כל סבב יופיע כאן כנקודה.</p>`}
    </section>

    <section class="block">
      <div class="row-head"><h2 class="h-sec">לפי קטגוריה</h2><span class="muted">השיא בכל אחת</span></div>
      <div class="cat-rows">${rows}</div>
    </section>

    <section class="block">
      <div class="row-head"><h2 class="h-sec">מבחנים מלאים</h2><span class="muted">${levelTitle(level)}</span></div>
      ${exams.length ? `
        <div class="cat-rows">
          ${exams.slice(-6).reverse().map((row) => `
            <div class="cat-row static">
              <span class="mono exam-date">${formatShortDate(row.at)}</span>
              <span class="cat-row-info"><strong>מבחן מלא</strong><span>${row.correct}/${row.total} נכונות${row.seconds ? ` · ${formatClock(row.seconds)}` : ""}</span></span>
              <span class="meter" aria-hidden="true"><i style="width:${row.percent}%"></i></span>
              <span class="mono cat-row-pct">${row.percent}%</span>
            </div>
          `).join("")}
        </div>
      ` : `<p class="chart-empty">עוד אין מבחן מלא ב${levelTitle(level)} בפרופיל הזה.</p>`}
    </section>

    <div class="actions end">
      <button type="button" class="link-btn" id="clear-history">מחיקת ההיסטוריה של הפרופיל</button>
    </div>
  `;

  app.querySelectorAll("[data-progress-level]").forEach((button) => {
    button.addEventListener("click", () => {
      state.progressLevel = button.dataset.progressLevel;
      showProgress();
    });
  });
  app.querySelectorAll(".cat-row[data-section]").forEach((button) => {
    button.addEventListener("click", () => showSectionLevels(button.dataset.section));
  });
  document.getElementById("clear-history").addEventListener("click", () => {
    if (window.confirm("למחוק את כל היסטוריית התרגול של הפרופיל הפעיל?")) {
      saveHistory([]);
      showProgress();
    }
  });
}

function renderLineChart(rows) {
  const width = 640;
  const height = 250;
  const padL = 40;
  const padR = 28;
  const padT = 34;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const coords = rows.map((row, index) => ({
    x: padL + (rows.length === 1 ? plotW / 2 : (index / (rows.length - 1)) * plotW),
    y: padT + plotH - (row.percent / 100) * plotH,
    row,
  }));
  const line = coords.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const last = coords[coords.length - 1];
  const priorMax = rows.length > 1 ? Math.max(...rows.slice(0, -1).map((row) => row.percent)) : null;
  const isRecord = priorMax !== null && last.row.percent > priorMax;

  const gridLines = [0, 50, 100].map((value) => {
    const y = padT + plotH - (value / 100) * plotH;
    return `
      <line x1="${padL}" y1="${y}" x2="${padL + plotW}" y2="${y}" stroke="#e3dccf" ${value === 50 ? 'stroke-dasharray="4 5"' : ""}/>
      <text x="${padL - 10}" y="${y + 4}" text-anchor="end" class="chart-axis">${value}</text>
    `;
  }).join("");

  const dots = coords.map((point, index) => {
    const title = SECTIONS.find((section) => section.id === point.row.sectionId)?.title || "";
    const isLast = index === coords.length - 1;
    return `
      <circle cx="${point.x}" cy="${point.y}" r="${isLast ? 6.5 : 4.5}" fill="${isLast ? "#e0573a" : "#ffffff"}" stroke="${isLast ? "#e0573a" : "#1c1b19"}" stroke-width="2">
        <title>${escapeXml(title)} · ${point.row.percent}% · ${formatShortDate(point.row.at)}</title>
      </circle>
    `;
  }).join("");

  const noteLeft = last.x > width - 150;
  const note = isRecord ? `
    <path d="M${noteLeft ? last.x - 70 : last.x + 64} ${Math.max(last.y - 30, 16)} q ${noteLeft ? 30 : -30} 2 ${noteLeft ? 56 : -56} ${Math.min(24, last.y - 12)}" fill="none" stroke="#e0573a" stroke-width="1.6" stroke-linecap="round"/>
    <text x="${noteLeft ? last.x - 74 : last.x + 68}" y="${Math.max(last.y - 26, 20)}" text-anchor="${noteLeft ? "end" : "start"}" class="chart-note">שיא חדש</text>
  ` : "";

  return `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="מגמת ציונים בסבבים האחרונים">
      ${gridLines}
      <path d="${line}" fill="none" stroke="#1c1b19" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${dots}
      ${note}
      <text x="${padL}" y="${height - 8}" class="chart-date">${escapeXml(formatShortDate(rows[0].at))}</text>
      <text x="${padL + plotW}" y="${height - 8}" text-anchor="end" class="chart-date">${escapeXml(formatShortDate(last.row.at))}</text>
    </svg>
  `;
}

/* ---------- attempts ---------- */

function scoreCurrentAttempt() {
  const section = currentSection();
  const questions = testQuestions();
  let correct = 0;
  let answered = 0;
  questions.forEach((question, index) => {
    const status = resultStatus(section.id, question, state.answers[index]);
    if (status !== "skip") answered += 1;
    if (status === "ok") correct += 1;
  });
  return {
    sectionId: section.id,
    correct,
    answered,
    total: questions.length,
    percent: questions.length ? Math.round((correct / questions.length) * 100) : 0,
    seconds: state.usedSeconds,
  };
}

function saveCurrentAttempt() {
  if (state.savedAttempt || !state.sectionId) return;
  const score = scoreCurrentAttempt();
  if (state.exam?.demo) {
    // The sample exam is never saved.
    state.exam.results.push(score);
    state.lastResult = { ...score, prevBest: null };
    state.savedAttempt = true;
    return;
  }
  const history = loadHistory();
  const previous = state.exam ? null : sectionBest(score.sectionId, history, state.level);
  history.push({
    id: Date.now(),
    ...score,
    level: state.level,
    kind: state.exam ? "exam-part" : "practice",
    at: new Date().toISOString(),
  });
  saveHistory(history);
  if (state.exam) {
    state.exam.results.push(score);
  }
  state.lastResult = { ...score, prevBest: previous ? previous.percent : null };
  state.savedAttempt = true;
}

function openSection(sectionId, levelId = state.level, { skipExamples = false } = {}) {
  clearTimers();
  state.sectionId = sectionId;
  state.level = levelId || "easy";
  state.manualOpen = false;
  state.exam = null;
  state.skipExamples = skipExamples;
  state.session = drawSessionQuestions(sectionId, state.level, "practice");
  const section = currentSection();
  if (section?.hasManual) {
    renderManualIntro();
    return;
  }
  if (skipExamples) {
    renderGate();
    return;
  }
  startExamples(sectionId);
}

function renderManualIntro() {
  const section = currentSection();
  setScreen("manual");
  setTimeTrack(false);
  focusBar({ count: "קריאת מסמך" });
  app.innerHTML = `
    <section class="q-screen">
      <p class="q-instruction">קוראים את המפרט עד הסוף. כדאי לסכם בדף נתונים: חלקים, גדלים, סדר בדיקות ומצבי לוח.</p>
      ${renderNabiyaManual()}
      <div class="q-footer">
        <button type="button" class="link-btn" id="back-home">חזרה לקטגוריות</button>
        <button type="button" class="primary" id="manual-continue">${state.skipExamples ? "המשך לשאלות" : "המשך לדוגמאות"}</button>
      </div>
    </section>
  `;
  document.getElementById("manual-continue").addEventListener("click", () => {
    if (state.skipExamples) renderGate();
    else startExamples(section.id);
  });
  document.getElementById("back-home").addEventListener("click", showHome);
}

function irrigationSceneSvg() {
  const cells = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const x = 318 + col * 22;
      const y = 78 + row * 22;
      const occupied = (row + col) % 3 !== 2;
      cells.push(`
        <rect x="${x}" y="${y}" width="18" height="18" rx="3" fill="${occupied ? "#e5f2ea" : "#ffffff"}" stroke="#1c1b19" stroke-width="1"/>
        ${occupied ? `
          <path d="M${x + 9} ${y + 14} V${y + 8}" stroke="#2f8f62" stroke-width="1.6" stroke-linecap="round"/>
          <ellipse cx="${x + 9}" cy="${y + 6}" rx="4.5" ry="3.2" fill="#2f8f62"/>
          <ellipse cx="${x + 6}" cy="${y + 7.5}" rx="3.2" ry="2.2" fill="#5aa882"/>
          <ellipse cx="${x + 12}" cy="${y + 7.5}" rx="3.2" ry="2.2" fill="#5aa882"/>
        ` : ""}
      `);
    }
  }

  return `
    <svg class="irrigation-scene" viewBox="0 0 560 260" role="img" aria-label="הדמיית מערכת השקייה בחממה">
      <defs>
        <linearGradient id="gh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fbf8f2"/>
          <stop offset="100%" stop-color="#f7f3ec"/>
        </linearGradient>
        <linearGradient id="tank-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d6e2e8"/>
          <stop offset="100%" stop-color="#8aa6b8"/>
        </linearGradient>
        <linearGradient id="tank-fert" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e2e8cc"/>
          <stop offset="100%" stop-color="#9aab6e"/>
        </linearGradient>
        <linearGradient id="tank-guard" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f6c7b8"/>
          <stop offset="100%" stop-color="#e0573a"/>
        </linearGradient>
        <linearGradient id="machine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#f1ebe1"/>
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="560" height="260" rx="18" fill="url(#gh-sky)"/>
      <path d="M20 40 Q280 8 540 40 V70 Q280 42 20 70 Z" fill="#ece5d9" opacity="0.85"/>
      <rect x="18" y="198" width="524" height="44" rx="8" fill="#e3dccf"/>
      <rect x="18" y="198" width="524" height="10" fill="#d6ccbb"/>

      <!-- tanks -->
      <g class="irr-tank">
        <rect x="28" y="88" width="44" height="88" rx="8" fill="url(#tank-water)" stroke="#1c1b19" stroke-width="2"/>
        <rect x="34" y="96" width="32" height="28" rx="4" fill="#ffffff" opacity="0.55"/>
        <circle cx="50" cy="78" r="10" fill="#8aa6b8" stroke="#1c1b19" stroke-width="2"/>
        <text x="50" y="192" text-anchor="middle" font-size="11" font-weight="700" fill="#1c1b19">מים</text>
      </g>
      <g class="irr-tank">
        <rect x="84" y="88" width="44" height="88" rx="8" fill="url(#tank-fert)" stroke="#1c1b19" stroke-width="2"/>
        <rect x="90" y="96" width="32" height="28" rx="4" fill="#ffffff" opacity="0.55"/>
        <circle cx="106" cy="78" r="10" fill="#9aab6e" stroke="#1c1b19" stroke-width="2"/>
        <text x="106" y="192" text-anchor="middle" font-size="11" font-weight="700" fill="#1c1b19">דשן</text>
      </g>
      <g class="irr-tank">
        <rect x="140" y="88" width="44" height="88" rx="8" fill="url(#tank-guard)" stroke="#1c1b19" stroke-width="2"/>
        <rect x="146" y="96" width="32" height="28" rx="4" fill="#ffffff" opacity="0.55"/>
        <circle cx="162" cy="78" r="10" fill="#e0573a" stroke="#1c1b19" stroke-width="2"/>
        <text x="162" y="192" text-anchor="middle" font-size="11" font-weight="700" fill="#1c1b19">מגן</text>
      </g>

      <!-- pipes into processor -->
      <path class="irr-flow" d="M72 130 H198" stroke="#8aa6b8" stroke-width="5" stroke-linecap="round"/>
      <path class="irr-flow" d="M128 130 H198" stroke="#9aab6e" stroke-width="5" stroke-linecap="round"/>
      <path class="irr-flow" d="M184 130 H198" stroke="#e0573a" stroke-width="5" stroke-linecap="round"/>

      <!-- dosing processor -->
      <g>
        <rect x="198" y="78" width="92" height="100" rx="14" fill="url(#machine)" stroke="#1c1b19" stroke-width="2.2"/>
        <rect x="210" y="92" width="68" height="36" rx="8" fill="#33312d"/>
        <text x="244" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="#f7f3ec">מינון</text>
        <circle cx="220" cy="150" r="6" fill="#2f8f62"/>
        <circle cx="244" cy="150" r="6" fill="#f3b9a8"/>
        <circle cx="268" cy="150" r="6" fill="#8aa6b8"/>
        <text x="244" y="172" text-anchor="middle" font-size="11" font-weight="700" fill="#1c1b19">מעבד</text>
      </g>

      <!-- hose to tray -->
      <path class="irr-flow" d="M290 128 C310 128 310 108 330 108" stroke="#1c1b19" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="330" cy="108" r="5" fill="#8aa6b8"/>

      <!-- planting tray 4x6 -->
      <g>
        <rect x="308" y="62" width="148" height="116" rx="12" fill="#c9bfae" stroke="#1c1b19" stroke-width="2"/>
        <rect x="314" y="68" width="136" height="104" rx="8" fill="#b3a892"/>
        ${cells.join("")}
        <text x="382" y="192" text-anchor="middle" font-size="11" font-weight="700" fill="#1c1b19">משטח שתילה 4×6</text>
      </g>

      <!-- status panel -->
      <g>
        <rect x="478" y="78" width="64" height="100" rx="12" fill="#33312d" stroke="#1c1b19" stroke-width="2"/>
        <rect x="486" y="90" width="48" height="28" rx="6" fill="#1c1b19"/>
        <text x="510" y="108" text-anchor="middle" font-size="11" font-weight="700" fill="#e5f2ea">תקין</text>
        <rect x="490" y="130" width="12" height="12" rx="3" fill="#2f8f62"/>
        <rect x="508" y="130" width="12" height="12" rx="3" fill="#f3b9a8"/>
        <rect x="526" y="130" width="12" height="12" rx="3" fill="#e0573a"/>
        <text x="510" y="164" text-anchor="middle" font-size="10" font-weight="700" fill="#f1ebe1">לוח חיווי</text>
      </g>
      <path d="M456 128 H478" stroke="#1c1b19" stroke-width="3"/>
    </svg>
  `;
}

function renderNabiyaManual() {
  return `
    <article class="manual">
      <header class="manual-head">
        <h2>מפרט תפעול — מערכת השקייה</h2>
        <p>תחנת מינון והשקיה אוטומטית לשתילים בחממה. אין צורך בידע מוקדם; כל הכללים מופיעים כאן.</p>
      </header>

      <figure class="manual-figure">
        ${irrigationSceneSvg()}
        <figcaption>התחנה: מיכלים וצינורות → מעבד מינון → מגש שתילים 4×6 ולוח חיווי</figcaption>
      </figure>

      <section class="manual-block">
        <h3>1. חלקי המערכת</h3>
        <ul>
          <li><strong>צינורות הזנה:</strong> שלושה — מים, דשן, מגן. אפשר לפתוח או לסגור כל אחד.</li>
          <li><strong>מעבד מינון:</strong> מקבל מתכון של חמישה ערכים ומערבב לפיהם.</li>
          <li><strong>משטח שתילה:</strong> רשת של 4 שורות × 6 עמודות = <strong>24 תאים</strong>.</li>
          <li><strong>לוח חיווי:</strong> מציג את מצב הריצה אחרי הבדיקות.</li>
        </ul>
      </section>

      <section class="manual-block">
        <h3>2. חמשת ערכי המתכון</h3>
        <p>כל מתכון כולל באחוזים: <strong>מים</strong>, <strong>חנקן</strong>, <strong>זרחן</strong>, <strong>אשלגן</strong>, <strong>מגן</strong>.</p>
        <ul>
          <li>כל ערך חייב להיות מספר שלם ≥ 0.</li>
          <li>סכום חמשת הערכים חייב להיות ≤ 100.</li>
          <li>מה שנשאר עד 100 נחשב <strong>אוויר</strong> (לא רכיב פעיל).</li>
          <li>חנקן, זרחן ואשלגן מגיעים מ<strong>צינור הדשן</strong> המשותף; המעבד מפריד לפי המתכון.</li>
          <li>מים מגיעים מצינור המים; מגן מצינור המגן.</li>
        </ul>
      </section>

      <section class="manual-block">
        <h3>3. סדר הבדיקות (חשוב)</h3>
        <ol>
          <li><strong>תקינות מתכון:</strong> אם ערך שלילי / לא שלם / סכום &gt; 100 → <em>שגיאה</em> ונעצרים.</li>
          <li><strong>צינורות:</strong> אם רכיב נדרש &gt; 0 והצינור שמזין אותו סגור → <em>תקיעה</em>.</li>
          <li><strong>מקום במשטח:</strong> אם מספר תאי השתיל גדול ממספר התאים הפנויים → <em>תקיעה</em>.</li>
        </ol>
        <p>אם המתכון לא תקין — לא בודקים צינורות ומקום; התוצאה היא שגיאה.</p>
      </section>

      <section class="manual-block">
        <h3>4. מצבי לוח החיווי</h3>
        <div class="manual-table">
          <div><strong>תקין</strong><span>מתכון תקין, צינורות תקינים, יש מקום, וסכום ≥ 40</span></div>
          <div><strong>אזהרה</strong><span>הכול תקין לריצה, אבל סכום המתכון &lt; 40 (חסר מזון). המערכת עדיין רצה</span></div>
          <div><strong>שגיאה</strong><span>מתכון לא חוקי</span></div>
          <div><strong>תקיעה</strong><span>צינור סגור לרכיב נדרש, או אין מספיק מקום במשטח</span></div>
        </div>
      </section>

      <section class="manual-block">
        <h3>5. גודל שתיל ויחס בלוקים</h3>
        <ul>
          <li>גודל שתיל = מספר התאים שהוא תופס (למשל 2×4 = 8 תאים).</li>
          <li>שינוי יחס הבלוקים (למשל מ־2×4 ל־4×2) משנה רק את <strong>סידור</strong> התאים במשטח.</li>
          <li>אם מכפלת השורות×עמודות נשארת זהה — <strong>מספר התאים לא משתנה</strong>.</li>
          <li>יחס הבלוקים <strong>לא משפיע</strong> על ערכי המתכון במעבד. המתכון נקבע בנפרד.</li>
        </ul>
      </section>

      <section class="manual-block tip">
        <h3>טיפ לדף נתונים</h3>
        <p>רשמו: 4 חלקים · 5 ערכים · סכום ≤ 100 · סדר בדיקה · 4 מצבי לוח · משטח 24 · בלוקים ≠ מתכון.</p>
      </section>
    </article>
  `;
}

function manualToggleHtml() {
  if (!currentSection()?.hasManual) return "";
  return `
    <div class="manual-tools">
      <button type="button" class="ghost small" id="toggle-manual" aria-expanded="${state.manualOpen}">${state.manualOpen ? "הסתרת המסמך" : "פתיחת המסמך"}</button>
    </div>
    <div class="manual-drawer" id="manual-drawer" ${state.manualOpen ? "" : "hidden"}>
      ${renderNabiyaManual()}
    </div>
  `;
}

function bindManualToggle() {
  const button = document.getElementById("toggle-manual");
  const drawer = document.getElementById("manual-drawer");
  if (!button || !drawer) return;
  button.addEventListener("click", () => {
    state.manualOpen = !state.manualOpen;
    drawer.hidden = !state.manualOpen;
    button.textContent = state.manualOpen ? "הסתרת המסמך" : "פתיחת המסמך";
    button.setAttribute("aria-expanded", String(state.manualOpen));
  });
}

/* ---------- examples ---------- */

function startExamples(sectionId) {
  clearTimers();
  state.sectionId = sectionId;
  state.exampleIndex = 0;
  state.manualOpen = false;
  if (!state.session.examples?.length && !state.exam) {
    state.session = drawSessionQuestions(sectionId, state.level, "practice");
  }
  if (!exampleQuestions().length) {
    renderGate();
    return;
  }
  setScreen("examples");
  setTimeTrack(false);
  renderExample();
}

function renderExample() {
  const section = currentSection();
  const examples = exampleQuestions();
  const question = examples[state.exampleIndex];
  const last = state.exampleIndex === examples.length - 1;
  focusBar({ count: `דוגמה ${state.exampleIndex + 1} מתוך ${examples.length}` });
  window.scrollTo(0, 0);

  app.innerHTML = `
    <section class="q-screen">
      <p class="q-instruction">${section.instruction}</p>
      ${manualToggleHtml()}
      <div class="q-body">${renderBody(section.id, question)}</div>
      <div id="feedback" class="feedback" hidden></div>
      <div class="q-footer">
        <button type="button" class="link-btn" id="skip-examples">דילוג לשאלות</button>
        <button type="button" class="primary" id="example-next" hidden>${last ? "לחלק האמיתי ←" : "לדוגמה הבאה ←"}</button>
      </div>
    </section>
  `;

  bindManualToggle();
  bindExampleChoices(question);
  document.getElementById("skip-examples").addEventListener("click", renderGate);
  document.getElementById("example-next").addEventListener("click", () => {
    if (last) {
      renderGate();
      return;
    }
    state.exampleIndex += 1;
    renderExample();
  });
}

function bindExampleChoices(question) {
  app.querySelectorAll("[data-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const expected = expectedAnswer(state.sectionId, question);
      const selected = button.dataset.choice;
      const correct = String(selected) === expected;

      app.querySelectorAll("[data-choice]").forEach((item) => {
        item.disabled = true;
        if (item.dataset.choice === expected) item.classList.add("correct");
        if (item.dataset.choice === selected && !correct) item.classList.add("wrong");
      });

      if (state.sectionId === "boxes") {
        const figure = document.getElementById("boxes-figure");
        if (figure) {
          figure.outerHTML = boxesSolutionHtml(question, { id: "example" });
          bindBoxesSolutionToggle();
        }
      }

      const explain = explainText(state.sectionId, question);
      const feedback = document.getElementById("feedback");
      feedback.hidden = false;
      feedback.className = `feedback ${correct ? "ok" : "bad"}`;
      feedback.innerHTML = correct
        ? `<strong>נכון.</strong> ${explain}`
        : `<strong>לא בדיוק.</strong> התשובה היא ${displayAnswer(question)}. ${explain}`;

      const next = document.getElementById("example-next");
      next.hidden = false;
      next.focus({ preventScroll: true });
    });
  });
}

/* ---------- gate + test ---------- */

function renderGate() {
  const section = currentSection();
  const count = testQuestions().length;
  const seconds = sectionSeconds(section);
  setScreen("gate");
  setTimeTrack(false);
  focusBar();
  app.innerHTML = `
    <section class="sheet gate-card">
      <p class="kicker">${section.title}</p>
      <h1>מוכנה?</h1>
      <dl class="gate-meta">
        <div><dt>שאלות</dt><dd class="mono">${count}</dd></div>
        <div><dt>זמן</dt><dd class="mono">${formatClock(seconds)}</dd></div>
        <div><dt>רמה</dt><dd>${levelBadge()}</dd></div>
      </dl>
      <ul class="gate-tips">
        <li>אפשר לחזור לכל שאלה דרך הנקודות שלמעלה.</li>
        <li class="desk-only">מקשים <kbd>1</kbd>–<kbd>4</kbd> בוחרים תשובה, החיצים עוברים בין שאלות.</li>
        ${section.hasManual ? "<li>המסמך זמין בזמן השאלות דרך „פתיחת המסמך”.</li>" : ""}
      </ul>
      <button type="button" class="primary wide" id="start-test">להתחיל · השעון רץ</button>
    </section>
  `;
  document.getElementById("start-test").addEventListener("click", startTest);
}

function startTest() {
  clearTimers();
  const questions = testQuestions();
  state.testIndex = 0;
  state.answers = questions.map(() => null);
  state.remaining = sectionSeconds();
  state.usedSeconds = 0;
  state.manualOpen = false;
  state.savedAttempt = false;
  setScreen("test");
  setTimeTrack(true);
  renderTest();
  startTimer();
}

function startTimer() {
  updateTimerDisplay();
  state.timerId = setInterval(() => {
    state.remaining -= 1;
    updateTimerDisplay();
    if (state.remaining <= 0) {
      clearTimers();
      finishTest();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const total = sectionSeconds();
  const left = Math.max(state.remaining, 0);
  const urgent = left <= Math.max(20, Math.round(total * 0.1));
  const timer = document.getElementById("fb-timer");
  if (timer) {
    timer.innerHTML = timerHtml();
    timer.classList.toggle("urgent", urgent);
  }
  const fill = document.getElementById("time-fill");
  if (fill) {
    fill.style.width = `${(left / total) * 100}%`;
    fill.classList.toggle("urgent", urgent);
  }
}

function dotsHtml() {
  return `
    <nav class="dots" aria-label="מעבר בין שאלות">
      ${state.answers.map((answer, index) => {
        const answered = answer !== null;
        const current = index === state.testIndex;
        return `<button type="button" class="dot ${answered ? "answered" : ""} ${current ? "current" : ""}" data-goto="${index}" aria-label="שאלה ${index + 1}${answered ? ", נענתה" : ""}" ${current ? 'aria-current="step"' : ""}></button>`;
      }).join("")}
    </nav>
  `;
}

function renderTest() {
  const section = currentSection();
  const questions = testQuestions();
  const question = questions[state.testIndex];
  const selected = state.answers[state.testIndex];
  const isLast = state.testIndex === questions.length - 1;
  const unanswered = state.answers.filter((answer) => answer === null).length;
  focusBar({ count: `שאלה <span class="mono">${state.testIndex + 1}</span> מתוך <span class="mono">${questions.length}</span>`, timer: true });
  updateTimerDisplay();
  window.scrollTo(0, 0);

  app.innerHTML = `
    <section class="q-screen">
      ${dotsHtml()}
      <p class="q-instruction">${section.instruction}</p>
      ${manualToggleHtml()}
      <div class="q-body">${renderBody(section.id, question, selected)}</div>
      <div class="q-footer">
        <div class="q-nav">
          <button type="button" class="ghost" id="prev-btn" ${state.testIndex === 0 ? "disabled" : ""}>→ הקודמת</button>
          ${isLast ? "" : `<button type="button" class="ghost" id="next-btn">הבאה ←</button>`}
          ${unanswered === 0 ? `<button type="button" class="primary" id="submit-btn">הגשה</button>` : ""}
        </div>
        ${unanswered === 0 ? "" : `<button type="button" class="link-btn" id="finish-btn">סיום מוקדם</button>`}
      </div>
    </section>
  `;

  bindManualToggle();
  bindTestChoices();
  app.querySelectorAll("[data-goto]").forEach((button) => {
    button.addEventListener("click", () => jumpTo(Number(button.dataset.goto)));
  });
  document.getElementById("prev-btn").addEventListener("click", () => moveTest(-1));
  document.getElementById("next-btn")?.addEventListener("click", () => moveTest(1));
  document.getElementById("submit-btn")?.addEventListener("click", finishTest);
  document.getElementById("finish-btn")?.addEventListener("click", () => {
    const left = state.answers.filter((answer) => answer === null).length;
    if (left && !window.confirm(`נשארו ${left} שאלות בלי תשובה. לסיים בכל זאת?`)) return;
    finishTest();
  });
}

function bindTestChoices() {
  app.querySelectorAll("[data-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      if (state.mode !== "test") return;
      const index = state.testIndex;
      state.answers[index] = button.dataset.choice;
      app.querySelectorAll("[data-choice]").forEach((item) => item.classList.remove("selected"));
      button.classList.add("selected");
      app.querySelector(`[data-goto="${index}"]`)?.classList.add("answered");

      if (state.autoNextId) clearTimeout(state.autoNextId);
      state.autoNextId = setTimeout(() => {
        state.autoNextId = null;
        if (state.mode !== "test" || state.testIndex !== index) return;
        const total = testQuestions().length;
        if (index < total - 1) {
          state.testIndex = index + 1;
        } else {
          // Last question: go back to the first open one instead of submitting by surprise.
          const open = state.answers.findIndex((answer) => answer === null);
          if (open !== -1) state.testIndex = open;
        }
        renderTest();
      }, AUTO_NEXT_MS);
    });
  });
}

function jumpTo(index) {
  if (state.autoNextId) {
    clearTimeout(state.autoNextId);
    state.autoNextId = null;
  }
  if (index < 0 || index >= testQuestions().length || index === state.testIndex) return;
  state.testIndex = index;
  renderTest();
}

function moveTest(delta) {
  jumpTo(state.testIndex + delta);
}

function finishTest() {
  state.usedSeconds = Math.min(sectionSeconds(), sectionSeconds() - Math.max(state.remaining, 0));
  clearTimers();
  setTimeTrack(false);
  saveCurrentAttempt();
  if (state.exam) {
    const exam = state.exam;
    const last = exam.index >= exam.sectionIds.length - 1;
    const score = exam.results[exam.results.length - 1];
    setScreen("exam-part");
    focusBar();
    app.innerHTML = `
      <section class="sheet gate-card">
        ${examStrip(true)}
        <p class="kicker">${currentSection().title}</p>
        <h1>${last ? "החלק האחרון הסתיים." : "החלק הסתיים."}</h1>
        <dl class="gate-meta">
          <div><dt>נכונות</dt><dd class="mono">${score.correct}/${score.total}</dd></div>
          <div><dt>ציון</dt><dd class="mono">${score.percent}%</dd></div>
          <div><dt>זמן</dt><dd class="mono">${formatClock(score.seconds)}</dd></div>
        </dl>
        <p class="muted">${last ? "הסיכום המלא מחכה." : "נושמים רגע, וממשיכים לחלק הבא."}</p>
        <button type="button" class="primary wide" id="exam-next">${last ? "לסיכום המבחן" : "לחלק הבא ←"}</button>
      </section>
    `;
    document.getElementById("exam-next").addEventListener("click", () => {
      state.exam.index += 1;
      beginExamSection();
    });
    return;
  }
  setScreen("results");
  setProfileTop();
  renderResults();
}

function resultStatus(sectionId, question, selected) {
  const hasAnswer = selected !== null && selected !== undefined;
  if (!hasAnswer) return "skip";
  return String(selected) === expectedAnswer(sectionId, question) ? "ok" : "bad";
}

/* ---------- results ---------- */

function renderResults(selectedIndex) {
  const section = currentSection();
  const questions = testQuestions();
  const statuses = questions.map((question, index) => resultStatus(section.id, question, state.answers[index]));
  const correct = statuses.filter((status) => status === "ok").length;
  const wrong = statuses.filter((status) => status === "bad").length;
  const skipped = statuses.filter((status) => status === "skip").length;
  const result = state.lastResult || { ...scoreCurrentAttempt(), prevBest: null };
  const percent = result.percent;
  const isRecord = result.prevBest !== null && percent > result.prevBest;
  const message = resultMessage({ percent, prevBest: result.prevBest, skipped, total: questions.length });

  // Open the first question worth reviewing.
  if (selectedIndex === undefined) {
    const firstMiss = statuses.findIndex((status) => status !== "ok");
    selectedIndex = firstMiss === -1 ? null : firstMiss;
  }

  const bubbles = questions.map((_, index) => `
    <button type="button" class="qbub ${statuses[index]} ${selectedIndex === index ? "active" : ""}" data-result="${index}" aria-label="שאלה ${index + 1}">${index + 1}</button>
  `).join("");

  const detail = selectedIndex === null
    ? `<div class="qdetail muted-detail">הכול נכון. אין מה לתקן הפעם.</div>`
    : questionDetail(section, questions[selectedIndex], state.answers[selectedIndex], statuses[selectedIndex], selectedIndex);

  app.innerHTML = `
    <section class="results-top">
      <div class="results-hero">
        <h1 class="done-title">סיימת.</h1>
        <p class="done-sub"><span class="mono">${correct}</span> מתוך <span class="mono">${questions.length}</span> נכונות · ${section.title} · ${levelTitle()}</p>
        ${tai(message.pose, message.text, { size: "s" })}
        <div class="actions">
          <button type="button" class="primary" id="retry-btn">עוד סבב</button>
          <button type="button" class="ghost" id="progress-btn">גרפי התקדמות</button>
          <button type="button" class="link-btn" id="back-home">לכל הקטגוריות</button>
        </div>
      </div>
      ${receiptHtml({
        title: `${section.title} · ${levelTitle()}`,
        rows: [
          ["נכונות", `${correct}/${questions.length}`],
          ["שגויות", wrong],
          ["דילוגים", skipped],
          ["זמן", formatClock(result.seconds)],
          ["שיא קודם", result.prevBest === null ? "—" : `${result.prevBest}%`],
        ],
        total: `${percent}%`,
        stamp: percent >= PASS_PERCENT ? "עבר!" : null,
        note: isRecord ? "שיא חדש" : null,
      })}
    </section>

    <section class="qmap-card">
      <div class="row-head">
        <h2 class="h-sec">מפת שאלות</h2>
        <div class="legend">
          <span><i class="lg ok"></i>נכון</span>
          <span><i class="lg bad"></i>שגוי</span>
          <span><i class="lg skip"></i>דילוג</span>
        </div>
      </div>
      <div class="qmap">${bubbles}</div>
      ${detail}
    </section>
  `;

  app.querySelectorAll("[data-result]").forEach((button) => {
    button.addEventListener("click", () => {
      renderResults(Number(button.dataset.result));
      document.querySelector(".qmap-card")?.scrollIntoView({ block: "nearest" });
    });
  });
  bindBoxesSolutionToggle();
  document.getElementById("retry-btn").addEventListener("click", () => {
    state.savedAttempt = false;
    state.lastResult = null;
    state.session = drawSessionQuestions(section.id, state.level, "practice");
    renderGate();
  });
  document.getElementById("progress-btn").addEventListener("click", showProgress);
  document.getElementById("back-home").addEventListener("click", showHome);
}

function questionDetail(section, question, selected, status, index) {
  const hasAnswer = selected !== null && selected !== undefined;
  const statusText = status === "ok" ? "נכון" : status === "bad" ? "שגוי" : "לא נענתה";
  const mine = hasAnswer ? formatChoice(section.id, question, selected) : "";
  return `
    <article class="qdetail">
      <header class="qdetail-head">
        <strong>שאלה ${index + 1}</strong>
        <span class="status-tag ${status}">${statusText}</span>
      </header>
      <div class="qdetail-snippet">${reviewSnippet(section.id, question)}</div>
      <dl class="qdetail-rows">
        <div>
          <dt>התשובה שלך</dt>
          <dd>${!hasAnswer ? '<span class="muted">—</span>' : status === "ok" ? `<span class="circled">${mine}</span>` : `<s class="struck">${mine}</s>`}</dd>
        </div>
        ${status === "ok" ? "" : `
          <div>
            <dt>התשובה הנכונה</dt>
            <dd><span class="circled">${displayAnswer(question)}</span></dd>
          </div>
        `}
      </dl>
      ${explainText(section.id, question) ? `<p class="qdetail-explain">${explainText(section.id, question)}</p>` : ""}
    </article>
  `;
}

function reviewSnippet(sectionId, question) {
  if (sectionId === "syntax") {
    return `<div class="chips small">${question.list.map((word, i) => `<span class="chip"><small>${i + 1}</small>${word}</span>`).join("")}</div><p>${question.prompt}</p>`;
  }
  if (sectionId === "pairs") return `<div class="pair small"><span class="pair-box">${question.left}</span><span class="pair-box">${question.right}</span></div>`;
  if (sectionId === "numbers") return seriesHtml(question.seq.map((num) => `<span class="seq-item">${num}</span>`), "small");
  if (sectionId === "shapes") return seriesHtml(question.sequence.map((shape) => `<span class="shape-frame">${shapeSvg(shape)}</span>`), "small shapes");
  if (sectionId === "boxes") return boxesSolutionHtml(question, { id: "review" });
  if (sectionId === "cubes") {
    return `
      <div class="review-figure cube-review">
        ${renderCubeNet(question)}
        <div class="mini-options">${question.choices.map((view, index) => `
          <span class="mini-option ${index === question.answer ? "correct" : ""}">${renderCubeView(question, view)}<b>${CHOICE_LETTERS[index]}</b></span>
        `).join("")}</div>
      </div>
    `;
  }
  if (sectionId === "matrix") return `<div class="review-figure">${renderMatrixGrid(question)}</div>`;
  if (sectionId === "grid") return `<div class="review-figure">${renderNumberGrid(question, true)}</div>`;
  if (sectionId === "nabiya") return `<p>${question.prompt}</p>`;
  return `
    <div class="review-figure">${renderDiagram(question.diagram)}</div>
    <div class="question-flow">${renderPrompt(question.prompt)}</div>
  `;
}

function formatChoice(sectionId, question, selected) {
  const index = Number(selected);
  if (sectionId === "shapes") return `<span class="inline-shape">${shapeSvg(question.choices[index])}</span> ${CHOICE_LETTERS[index]}`;
  if (sectionId === "cubes") return `<span class="inline-shape">${renderCubeView(question, question.choices[index])}</span> ${CHOICE_LETTERS[index]}`;
  if (sectionId === "matrix") return `<span class="inline-shape">${renderMatrixCell(question.choices[index])}</span> ${CHOICE_LETTERS[index]}`;
  if (sectionId === "diagram") return diagramChoiceHtml(selected);
  return `<bdi>${escapeXml(selected)}</bdi>`;
}

function explainText(sectionId, question) {
  if (sectionId === "boxes") return boxesExplain(question);
  return question.explain || "";
}

/* ---------- question bodies ---------- */

// A left-to-right series with arrows, ending in the missing term.
function seriesHtml(items, extra = "") {
  return `
    <div class="sequence ${extra}" dir="ltr">
      ${[...items, `<span class="seq-item seq-q">?</span>`].join('<span class="seq-arrow" aria-hidden="true">→</span>')}
    </div>
  `;
}

// Answer-sheet rows whose values are pictures (shapes, cube views, matrix cells).
function pictureChoices(pictures, selected, extra = "") {
  return `
    <div class="omr-list omr-shapes ${extra}">
      ${pictures.map((picture, index) => `
        <button type="button" class="omr ${String(selected) === String(index) ? "selected" : ""}" data-choice="${index}" aria-label="אפשרות ${CHOICE_LETTERS[index]}">
          <span class="bubble">${CHOICE_LETTERS[index]}</span>
          <span class="omr-val">${picture}</span>
        </button>
      `).join("")}
    </div>
  `;
}

function renderBody(sectionId, question, selected = null) {
  if (sectionId === "syntax") {
    return `
      <div class="chips">${question.list.map((word, index) => `<span class="chip"><small>${index + 1}</small>${word}</span>`).join("")}</div>
      <p class="prompt">${question.prompt}</p>
      ${choiceList(question.choices, selected)}
    `;
  }

  if (sectionId === "pairs") {
    return `
      <div class="pair">
        <span class="pair-box">${question.left}</span>
        <span class="pair-box">${question.right}</span>
      </div>
      ${choiceList(["זהה", "שונה"], selected, "omr-row")}
    `;
  }

  if (sectionId === "numbers") {
    return `
      ${seriesHtml(question.seq.map((num) => `<span class="seq-item">${num}</span>`))}
      ${choiceList(question.choices, selected)}
    `;
  }

  if (sectionId === "shapes") {
    return `
      ${seriesHtml(question.sequence.map((shape) => `<span class="shape-frame">${shapeSvg(shape)}</span>`), "shapes")}
      ${pictureChoices(question.choices.map(shapeSvg), selected)}
    `;
  }

  if (sectionId === "boxes") {
    return `
      <div class="boxes-figure" id="boxes-figure">${renderCubes(question)}</div>
      <p class="prompt">בכמה תיבות התיבה האדומה נוגעת בפאה שלמה? <span class="prompt-note">צלע או פינה לא נספרות</span></p>
      ${choiceList(["0", "1", "2", "3", "4", "5"], selected, "omr-grid")}
    `;
  }

  if (sectionId === "cubes") {
    return `
      <div class="figure-card">${renderCubeNet(question)}</div>
      <p class="prompt">איזו קובייה אפשר לקבל מקיפול הפריסה?</p>
      ${pictureChoices(question.choices.map((view) => renderCubeView(question, view)), selected, "omr-cubes")}
    `;
  }

  if (sectionId === "matrix") {
    return `
      <div class="figure-card">${renderMatrixGrid(question)}</div>
      <p class="prompt">איזו משבצת משלימה את הלוח?</p>
      ${pictureChoices(question.choices.map((cell) => renderMatrixCell(cell)), selected, "omr-matrix")}
    `;
  }

  if (sectionId === "grid") {
    return `
      <div class="figure-card">${renderNumberGrid(question)}</div>
      <p class="prompt">איזה מספר לא מופיע בלוח?</p>
      ${choiceList(question.choices, selected, "omr-grid")}
    `;
  }

  if (sectionId === "nabiya") {
    return `
      <p class="prompt">${question.prompt}</p>
      ${choiceList(question.choices, selected)}
    `;
  }

  return `
    <div class="diagram-wrap">
      <p class="flow-label">תרשים</p>
      ${renderDiagram(question.diagram)}
    </div>
    <div class="question-flow-card">
      <p class="flow-label">שאלה</p>
      <div class="question-flow">${renderPrompt(question.prompt)}</div>
    </div>
    ${choiceList(question.choices, selected, "", diagramChoiceHtml)}
  `;
}

// Answer sheet rows (OMR): a lettered bubble and the value.
function choiceList(choices, selected = null, variant = "", render = (choice) => `<bdi>${choice}</bdi>`) {
  return `
    <div class="omr-list ${variant}">
      ${choices.map((choice, index) => `
        <button type="button" class="omr ${String(selected) === String(choice) ? "selected" : ""}" data-choice="${escapeXml(choice)}">
          <span class="bubble">${CHOICE_LETTERS[index] || index + 1}</span>
          <span class="omr-val">${render(choice)}</span>
        </button>
      `).join("")}
    </div>
  `;
}

function expectedAnswer(sectionId, question) {
  if (sectionId === "boxes") return String(faceTouches(question.cubes, question.target));
  return String(question.answer);
}

function displayAnswer(question) {
  const sectionId = state.sectionId;
  if (["shapes", "cubes", "matrix"].includes(sectionId)) return formatChoice(sectionId, question, question.answer);
  if (sectionId === "boxes") return String(faceTouches(question.cubes, question.target));
  if (sectionId === "diagram") return diagramChoiceHtml(question.answer);
  return question.answer;
}

/* ---------- boxes: touching faces ---------- */

const TOUCH_DIRS = [
  { d: [1, 0, 0], label: "מימין" },
  { d: [-1, 0, 0], label: "מאחור משמאל" },
  { d: [0, 1, 0], label: "משמאל" },
  { d: [0, -1, 0], label: "מאחור מימין" },
  { d: [0, 0, 1], label: "מעל" },
  { d: [0, 0, -1], label: "מתחת" },
];

function touchingNeighbors(cubes, target) {
  const set = new Set(cubes.map((cube) => cube.join(",")));
  const [x, y, z] = target;
  return TOUCH_DIRS
    .map(({ d, label }) => {
      const pos = [x + d[0], y + d[1], z + d[2]];
      return set.has(pos.join(",")) ? { pos, label, dir: d } : null;
    })
    .filter(Boolean);
}

function faceTouches(cubes, target) {
  return touchingNeighbors(cubes, target).length;
}

function boxesExplain(question) {
  const hits = touchingNeighbors(question.cubes, question.target);
  if (!hits.length) return "אין תיבה עם פאה שלמה משותפת (צלע או פינה לא נספרות).";
  if (hits.length === 1) return `פאה שלמה אחת בלבד (${hits[0].label}). צלע או פינה לא נספרות.`;
  return `${hits.length} פאות שלמות: ${hits.map((hit) => hit.label).join(", ")}. צלע או פינה לא נספרות.`;
}

// After answering: the figure with the touching boxes marked, and a toggle back to the plain one.
function boxesSolutionHtml(question, { id = "boxes" } = {}) {
  return `
    <div class="boxes-solution" data-boxes-solution="${id}">
      <div class="boxes-figure" data-boxes-view="marked">${renderCubes(question, { highlightTouches: true })}</div>
      <div class="boxes-figure" data-boxes-view="plain" hidden>${renderCubes(question)}</div>
      <p class="touch-legend"><i class="lg target"></i>התיבה המסומנת <i class="lg touch"></i>נוגעות בפאה שלמה</p>
      <div class="seg small" role="group" aria-label="תצוגת פתרון">
        <button type="button" class="active" data-boxes-mode="marked">עם סימון</button>
        <button type="button" data-boxes-mode="plain">בלי סימון</button>
      </div>
    </div>
  `;
}

function bindBoxesSolutionToggle(root = app) {
  root.querySelectorAll("[data-boxes-solution]").forEach((wrap) => {
    const marked = wrap.querySelector('[data-boxes-view="marked"]');
    const plain = wrap.querySelector('[data-boxes-view="plain"]');
    wrap.querySelectorAll("[data-boxes-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        const showMarked = button.dataset.boxesMode === "marked";
        if (marked) marked.hidden = !showMarked;
        if (plain) plain.hidden = showMarked;
        wrap.querySelectorAll("[data-boxes-mode]").forEach((item) => item.classList.toggle("active", item === button));
      });
    });
  });
}

// Isometric voxels, painted back to front. screen = ((x-y)*tw/2, (x+y)*th/2 - z*vh).
// vh must differ from th, or a raised cube's back edge lines up with the floor behind it.
const ISO = { tw: 52, th: 26, vh: 34 };
const BOX_COLORS = {
  plain: { top: "#ffffff", left: "#e3dccf", right: "#c9bfae" },
  touch: { top: "#fbf1cf", left: "#f0d98a", right: "#d9bb5c" },
  target: { top: "#f3a08b", left: "#e0573a", right: "#b8432b" },
};

function toScreen(x, y, z) {
  return [(x - y) * (ISO.tw / 2), (x + y) * (ISO.th / 2) - z * ISO.vh];
}

function polyFromScreen(corners, fill) {
  const points = corners.map((point) => point.join(",")).join(" ");
  return `<polygon points="${points}" fill="${fill}" stroke="#1c1b19" stroke-width="1.1" stroke-linejoin="round"/>`;
}

function paintVoxel(cube, colors, occupied, polys, bounds) {
  const [x, y, z] = cube;
  const showLeft = !occupied.has(`${x},${y + 1},${z}`);
  const showRight = !occupied.has(`${x + 1},${y},${z}`);
  const showTop = !occupied.has(`${x},${y},${z + 1}`);
  if (!showLeft && !showRight && !showTop) return;

  const top = toScreen(x, y, z + 1);
  const right = toScreen(x + 1, y, z + 1);
  const front = toScreen(x + 1, y + 1, z + 1);
  const left = toScreen(x, y + 1, z + 1);
  const br = toScreen(x + 1, y + 1, z);
  const bl = toScreen(x, y + 1, z);
  const rr = toScreen(x + 1, y, z);

  const faces = [];
  if (showLeft) faces.push([[front, left, bl, br], colors.left]);
  if (showRight) faces.push([[right, front, br, rr], colors.right]);
  if (showTop) faces.push([[top, right, front, left], colors.top]);

  faces.forEach(([corners, fill]) => {
    corners.forEach(([sx, sy]) => {
      bounds.xs.push(sx);
      bounds.ys.push(sy);
    });
    polys.push(polyFromScreen(corners, fill));
  });
}

function renderCubes(question, { highlightTouches = false } = {}) {
  const targetKey = question.target.join(",");
  const occupied = new Set(question.cubes.map((cube) => cube.join(",")));
  const touchKeys = new Set(highlightTouches
    ? touchingNeighbors(question.cubes, question.target).map((hit) => hit.pos.join(","))
    : []);

  const polys = [];
  const bounds = { xs: [], ys: [] };
  question.cubes
    .slice()
    .sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]))
    .forEach((cube) => {
      const key = cube.join(",");
      const colors = key === targetKey ? BOX_COLORS.target : touchKeys.has(key) ? BOX_COLORS.touch : BOX_COLORS.plain;
      paintVoxel(cube, colors, occupied, polys, bounds);
    });

  if (!bounds.xs.length) return `<svg class="cubes" viewBox="0 0 40 40" role="img" aria-label="מבנה תיבות תלת־ממדי"></svg>`;
  const minX = Math.min(...bounds.xs) - 16;
  const minY = Math.min(...bounds.ys) - 16;
  const width = Math.max(...bounds.xs) - minX + 16;
  const height = Math.max(...bounds.ys) - minY + 16;
  return `<svg class="cubes" viewBox="${minX} ${minY} ${width} ${height}" role="img" aria-label="מבנה תיבות תלת־ממדי">${polys.join("")}</svg>`;
}

/* ---------- flow diagrams ---------- */

function renderPrompt(parts) {
  return parts.map((part) => {
    if (part.token) return tokenSvg(part.token);
    return `<span>${part.text}</span>`;
  }).join('<span class="flow-arrow">→</span>');
}

// Exam style: the main line runs left to right; vertical lines run top to bottom
// (accent when they bring their own input, ink when they branch off the main line).
const FLOW_STYLE = { size: 30, gap: 96, fill: "#33312d", stroke: "#1c1b19", red: "#e0573a", black: "#1c1b19", font: 19, charW: 13 };

function flowHalf(shape) {
  const s = FLOW_STYLE.size;
  if (shape === "square") return [s * 0.65, s * 0.5];
  if (shape === "star") return [s * 0.72, s * 0.72];
  if (shape === "ring" || shape === "diamond") return [s * 0.58, s * 0.58];
  return [s * 0.5, s * 0.5];
}

function flowGlyph(shape, cx, cy, s = FLOW_STYLE.size) {
  const paint = `fill="${FLOW_STYLE.fill}" stroke="${FLOW_STYLE.stroke}" stroke-width="1.5"`;
  const pts = (list) => list.map(([x, y]) => `${cx + x * s},${cy + y * s}`).join(" ");
  if (shape === "square") return `<rect x="${cx - s * 0.65}" y="${cy - s / 2}" width="${s * 1.3}" height="${s}" ${paint}/>`;
  if (shape === "triangle") return `<polygon points="${pts([[0, -0.55], [0.55, 0.45], [-0.55, 0.45]])}" ${paint}/>`;
  if (shape === "diamond") return `<polygon points="${pts([[0, -0.58], [0.58, 0], [0, 0.58], [-0.58, 0]])}" ${paint}/>`;
  if (shape === "star") return `<polygon points="${pts([[0, -0.72], [0.14, -0.14], [0.72, 0], [0.14, 0.14], [0, 0.72], [-0.14, 0.14], [-0.72, 0], [-0.14, -0.14]])}" ${paint}/>`;
  if (shape === "plus") return `<polygon points="${pts([[-0.18, -0.5], [0.18, -0.5], [0.18, -0.18], [0.5, -0.18], [0.5, 0.18], [0.18, 0.18], [0.18, 0.5], [-0.18, 0.5], [-0.18, 0.18], [-0.5, 0.18], [-0.5, -0.18], [-0.18, -0.18]])}" ${paint}/>`;
  if (shape === "ring") {
    const o = s * 0.58;
    const i = s * 0.28;
    return `<path d="M${cx - o} ${cy}a${o} ${o} 0 1 0 ${2 * o} 0a${o} ${o} 0 1 0 ${-2 * o} 0ZM${cx - i} ${cy}a${i} ${i} 0 1 1 ${2 * i} 0a${i} ${i} 0 1 1 ${-2 * i} 0Z" fill-rule="evenodd" ${paint}/>`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="${s / 2}" ${paint}/>`;
}

function renderDiagram(d) {
  const { size, gap, red, black, font, charW } = FLOW_STYLE;
  const hasTop = d.verticals.some((v) => v.input !== null);
  const mainY = hasTop ? 92 : 40;
  const lowerY = mainY + 78;
  const x0 = 16 + d.main.input.length * charW + 58;
  const cx = (i) => x0 + i * gap;
  const last = d.main.shapes.length - 1;
  const text = (x, y, value, anchor = "middle") => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${font}" font-weight="700" fill="#1c1b19" font-family="Space Mono, monospace">${value}</text>`;
  const arrow = (x1, y1, x2, y2, color) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1.8" marker-end="url(#flow-${color === red ? "r" : "k"})"/>`;
  const parts = [];

  const [firstHw] = flowHalf(d.main.shapes[0]);
  parts.push(text(x0 - 52, mainY + 7, d.main.input, "end"));
  parts.push(arrow(x0 - 48, mainY, cx(0) - firstHw - 3, mainY, black));
  d.main.shapes.forEach((shape, i) => {
    if (i === last) return;
    parts.push(arrow(cx(i) + flowHalf(shape)[0], mainY, cx(i + 1) - flowHalf(d.main.shapes[i + 1])[0] - 3, mainY, black));
  });
  const [lastHw] = flowHalf(d.main.shapes[last]);
  parts.push(arrow(cx(last) + lastHw, mainY, cx(last) + lastHw + 38, mainY, black));
  parts.push(text(cx(last) + lastHw + 46, mainY + 7, d.main.output, "start"));

  d.verticals.forEach((v) => {
    const x = cx(v.col);
    const color = v.input === null ? black : red;
    const [, hh] = flowHalf(d.main.shapes[v.col]);
    const [, lh] = flowHalf(v.lower);
    if (v.input !== null) {
      parts.push(text(x, mainY - 66, v.input));
      parts.push(arrow(x, mainY - 58, x, mainY - hh - 3, red));
    }
    parts.push(arrow(x, mainY + hh, x, lowerY - lh - 3, color));
    parts.push(flowGlyph(v.lower, x, lowerY));
    parts.push(arrow(x, lowerY + lh, x, lowerY + lh + 32, color));
    parts.push(text(x, lowerY + lh + 56, v.output));
  });
  d.main.shapes.forEach((shape, i) => parts.push(flowGlyph(shape, cx(i), mainY)));

  const height = d.verticals.length ? lowerY + size / 2 + 76 : mainY + 30;
  const width = cx(last) + lastHw + 46 + d.main.output.length * charW + 16;
  return `
    <div class="diagram" aria-label="תרשים זרימה">
      <svg class="diagram-svg" viewBox="0 0 ${width} ${height}" style="max-width:${Math.round(width * 1.25)}px" role="img">
        <defs>
          <marker id="flow-k" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L9,4.5 L0,9 Z" fill="${black}"/></marker>
          <marker id="flow-r" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L9,4.5 L0,9 Z" fill="${red}"/></marker>
        </defs>
        ${parts.join("")}
      </svg>
    </div>
  `;
}

function tokenSvg(token) {
  return `<svg class="token" viewBox="0 0 40 40">${flowGlyph(token, 20, 20, 24)}</svg>`;
}

// Diagram answers are either a word or "seq:shape,shape" (an order of shapes).
function diagramChoiceHtml(choice) {
  if (!String(choice).startsWith("seq:")) return `<bdi>${escapeXml(choice)}</bdi>`;
  const shapes = choice.slice(4).split(",");
  return `<span class="token-seq" aria-label="${shapes.map((shape) => FLOW_SHAPE_NAMES[shape]).join(" ואז ")}">${shapes.map(tokenSvg).join('<span class="flow-arrow">→</span>')}</span>`;
}

function shapeSvg(shape) {
  const size = shape.size || 46;
  const fill = shape.fill || "#1c1b19";
  const stroke = "#1c1b19";
  const rotate = shape.rotate || 0;
  const dots = shape.dots || 0;
  let inner = "";

  if (shape.kind === "circle") {
    inner = `<circle cx="32" cy="32" r="${size / 2.4}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`;
  } else if (shape.kind === "square") {
    const side = size * 0.7;
    inner = `<rect x="${32 - side / 2}" y="${32 - side / 2}" width="${side}" height="${side}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`;
  } else if (shape.kind === "triangle") {
    inner = `<polygon points="32,${32 - size / 2.4} ${32 + size / 2.3},${32 + size / 2.6} ${32 - size / 2.3},${32 + size / 2.6}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`;
  } else if (shape.kind === "pentagon") {
    inner = `<polygon points="${regularPolygon(5, size / 2.5)}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`;
  } else if (shape.kind === "hexagon") {
    inner = `<polygon points="${regularPolygon(6, size / 2.5)}" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`;
  } else if (shape.kind === "arrow") {
    inner = `<polygon points="12,26 36,26 36,18 52,32 36,46 36,38 12,38" fill="#1c1b19" stroke="${stroke}" stroke-width="1.5"/>`;
  }

  const dotFill = fill === "#ffffff" ? "#1c1b19" : "#ffffff";
  const positions = [
    [32, 32],
    [26, 27],
    [38, 27],
    [26, 37],
    [38, 37],
  ];
  const dotsSvg = positions.slice(0, dots).map(([x, y]) =>
    `<circle cx="${x}" cy="${y}" r="2.4" fill="${dotFill}" />`
  ).join("");

  return `<svg width="64" height="64" viewBox="0 0 64 64"><g transform="rotate(${rotate} 32 32)">${inner}${dotsSvg}</g></svg>`;
}

function regularPolygon(sides, radius) {
  const points = [];
  for (let i = 0; i < sides; i += 1) {
    const angle = (-Math.PI / 2) + (i * 2 * Math.PI) / sides;
    points.push(`${32 + radius * Math.cos(angle)},${32 + radius * Math.sin(angle)}`);
  }
  return points.join(" ");
}

if (AUTH_ENABLED) {
  // Until Firebase answers, nobody is signed in on this page.
  clearActiveProfile();
  setTimeout(() => {
    if (account.ready) return;
    account.ready = true;
    account.failed = true;
    if (state.mode === "welcome") showEntry();
  }, AUTH_TIMEOUT_MS);
}
showEntry();
