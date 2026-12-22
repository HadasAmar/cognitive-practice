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
// Inside a round: the questions met so far are saved together when it ends.
const ROUND_MODES = new Set(["manual", "examples", "gate", "test"]);
const GRID_MODES = new Set(["home", "results", "progress", "profiles", "exam-results", "welcome", "subscription"]);
const NAV_FOR_MODE = {
  home: "home",
  levels: "home",
  "exam-intro": "exam",
  "exam-results": "exam",
  progress: "progress",
  profiles: "profiles",
};

const TIPS = [
  "בסדרות מספרים: תבדקי קודם הפרשים, אחר כך מכפלות, ורק בסוף חפשי שתי סדרות שזורות.",
  "בזיהוי צמדים: אל תסרקי את הכול בבת אחת. חלקי את המחרוזת למקטעים של 3-4 תווים.",
  "נתקעת על שאלה? תדלגי. תוכלי לחזור אליה בקלות דרך הנקודות למעלה.",
  "בתיבות: סופרים רק פאות שנוגעות במלואן. פינה או צלע משותפת לא נחשבות.",
  "בתחביר: לפני שמתחילים לספור, שימי לב מאיזה צד סופרים: מימין או משמאל.",
  "ביחס בין כמויות: קודם מצאי את הסכום הישן ופי כמה הכמות השתנתה, ורק אז הכפילי את החלק ששאלו עליו.",
  "דקה של נשימה עמוקה לפני מבחן מלא תוסיף לך יותר מעוד סבב בלחץ.",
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
  examplesSeen: false,
  lastResult: null,
  session: { examples: [], test: [] },
  exam: null,
};

/* ---------- helpers ---------- */

function roundToMinute(seconds) {
  return Math.max(60, Math.round(Number(seconds) / 60) * 60);
}

function sectionSeconds(section = currentSection(), level = state.level) {
  if (state.exam && section) {
    if (state.exam.demo) return demoSeconds(section.id);
    return roundToMinute(EXAM_SECONDS[section.id] || DEFAULT_TEST_SECONDS);
  }
  if (section?.levelSeconds) return section.levelSeconds[level === "hard" ? "hard" : "easy"];
  if (section?.hasManual) {
    const base = section.seconds || 480;
    if (level === "easy") return roundToMinute(base * 0.85);
    if (level === "hard") return roundToMinute(base * 1.1);
    return roundToMinute(base);
  }
  const base = section?.seconds || DEFAULT_TEST_SECONDS;
  if (section?.fixedTime) return roundToMinute(base);
  const easy = roundToMinute(base * 1.15);
  const hard = roundToMinute(base * 0.85);
  if (level === "easy") return easy === hard ? easy + 60 : easy;
  if (level === "hard") return hard;
  return roundToMinute(base);
}

// Computer knowledge (computers.js): topics with a study sheet, outside the full exam.
function isKnowledge(sectionId) {
  return Boolean(SECTIONS.find((section) => section.id === sectionId)?.knowledge);
}

const examTopics = () => SECTIONS.filter((section) => !section.knowledge);

function practiceSizeLabel(section, levelId) {
  const count = sessionDraw(section.id, levelId, "practice").test;
  return `${count} שאלות`;
}

function practiceExampleCount(section = currentSection()) {
  return sessionDraw(section.id, state.level || "easy", "practice").examples;
}

function stageTrailHtml(current) {
  if (state.exam) return "";
  const section = currentSection();
  const steps = [];
  if (section?.hasManual) steps.push({ id: "manual", title: "מסמך" });
  if (section?.knowledge && !state.skipExamples) steps.push({ id: "manual", title: "דף זיכרון" });
  if (!state.skipExamples) steps.push({ id: "examples", title: "דוגמאות" });
  steps.push({ id: "questions", title: "שאלות" });
  if (steps.length < 2) return ""; // a single step is no trail
  const currentIndex = Math.max(0, steps.findIndex((step) => step.id === current));
  return `
    <ol class="stage-trail" aria-label="שלבי הסבב">
      ${steps.map((step, index) => {
        const status = index < currentIndex ? "done" : index === currentIndex ? "now" : "";
        return `<li class="${status}"><span class="stage-num">${index + 1}</span><span>${step.title}</span></li>`;
      }).join("")}
    </ol>
  `;
}

function pathCardHtml(section) {
  const examples = sessionDraw(section.id, "easy", "practice").examples;
  const steps = [];
  if (section.hasManual) steps.push("קוראים מסמך חוקים קצר");
  if (section.knowledge) steps.push("קוראים דף זיכרון קצר");
  steps.push(`${examples} דוגמאות בלי שעון`);
  steps.push("שאלות עם שעון");
  return `
    <section class="path-card">
      <p class="path-kicker">איך הסבב עובד</p>
      <ol class="path-steps">
        ${steps.map((label, index) => `<li><span class="stage-num">${index + 1}</span>${label}</li>`).join("")}
      </ol>
      <p>קודם מתנסים בדוגמאות בלי שעון ורואים הסבר לכל תשובה. רק אחר כך מתחילות השאלות שנכנסות לציון.</p>
    </section>
  `;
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

// "4×6" or "2×4 = 8" inside Hebrew text would render reversed (6×4). Keep each expression left-to-right.
function isolateMath(text) {
  // Whole exercises (also with ÷, decimals and fractions), and a signed number on its own ("-3", "×2/3").
  // "3 פחות 6 = -3" is a Hebrew sentence, so it keeps its direction and only "-3" is isolated.
  return String(text ?? "").replace(/(^|[\s(])([-−×÷]\d+(?:[./]\d+)?)(?=$|[\s.,)])|\d+(?:[./]\d+)?\s*[×÷+\-−]\s*\d+(?:[./]\d+)?(?:\s*[×÷+\-−=]\s*[-−]?\d+(?:[./]\d+)?)*%?/g,
    (match, before, signed) => (signed ? `${before}<span dir="ltr" class="math">${signed}</span>` : `<span dir="ltr" class="math">${match}</span>`));
}

// Rounds of a topic that was removed from the site stay in the account, but are not shown.
function isPracticeRow(row) {
  return (!row.kind || row.kind === "practice") && SECTIONS.some((section) => section.id === row.sectionId);
}

// The full exam opens after one finished practice round, at any level, in every topic. These are the topics still missing.
function topicsBeforeExam(history = loadHistory()) {
  return examTopics().filter((section) => !account.practiced.has(section.id) && !sectionAttempts(section.id, history));
}

function examLockHtml(missing, names = false) {
  const left = missing.length === 1 ? "נשאר לך עוד נושא אחד" : `נשארו לך עוד ${missing.length} נושאים`;
  const list = names && missing.length <= 5 ? `: ${missing.map((section) => section.title).join(", ")}` : "";
  return `<p class="exam-lock" id="exam-lock">${LOCK_ICON}<span>המבחן ייפתח אחרי סבב תרגול אחד לפחות בכל נושא שבמבחן. ${left}${list}.</span></p>`;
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

function formatLongDate(iso) {
  return new Date(iso).toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" });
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
  if (!ROUND_MODES.has(mode)) flushSeen(); // one save per round
  state.mode = mode;
  document.body.classList.toggle("focus", FOCUS_MODES.has(mode));
  document.body.classList.toggle("grid-paper", GRID_MODES.has(mode));
  updateNav();
  window.scrollTo(0, 0);
}

// Practice, exams and charts are only for a running subscription, for an admin too. The server checks it too, for the history.
function hasAccess() {
  if (!AUTH_ENABLED) return true;
  const user = account.user;
  return Boolean(user?.access) && new Date(user.subscriptionEndsAt) > new Date();
}

// Every practice screen starts with this: without a subscription it shows the subscription page instead.
// With one, the practice code may still be on its way (practice-loader.js): then `retry` opens the screen once it is here.
function lockedScreen(retry) {
  if (!hasAccess()) {
    showSubscription();
    return true;
  }
  if (practiceReady()) return false;
  showLoading();
  ensurePractice().then((ok) => (ok ? retry() : showPracticeFailed(retry)));
  return true;
}

// The practice code did not arrive (offline, or the server refused it).
function showPracticeFailed(retry) {
  setScreen("welcome");
  setTimeTrack(false);
  setTopSide("");
  app.innerHTML = `<section class="loading-screen">
      ${tai("sleep", "התרגול לא נטען. כדאי לבדוק את החיבור לאינטרנט ולנסות שוב.", { size: "s" })}
      <button type="button" class="primary" id="practice-retry">לנסות שוב</button>
    </section>`;
  document.getElementById("practice-retry").addEventListener("click", () => {
    if (!hasAccess()) location.reload(); // the subscription may have ended: the page asks the server again
    else lockedScreen(retry);
  });
}

function updateNav() {
  const profile = getActiveProfile();
  nav.hidden = !profile || !hasAccess();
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

// Only for an admin account. The server decides who may really open /admin.
function adminLinkHtml(className) {
  return account.user?.admin ? `<a class="${className}" href="/admin">ניהול</a>` : "";
}

function setProfileTop() {
  setTopSide(`${profileChip()}${adminLinkHtml("admin-chip")}`);
  document.getElementById("profile-chip")?.addEventListener("click", async () => {
    if (await confirmLeave()) showMe();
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
  if (!state.exam) return section.title;
  const kind = state.exam.demo ? "מבחן לדוגמה" : "מבחן";
  return `${section.title} · ${kind} · חלק ${state.exam.index + 1}/${state.exam.sectionIds.length}`;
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
  document.getElementById("fb-exit").addEventListener("click", async () => {
    if (await confirmLeave()) showEntry();
  });
}

function pauseTimer() {
  if (!state.timerId) return false;
  clearInterval(state.timerId);
  state.timerId = null;
  return true;
}

function askConfirm({ title, text, confirmLabel = "אישור", cancelLabel = "ביטול", danger = false }) {
  document.getElementById("site-confirm")?.remove();
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.id = "site-confirm";
    dialog.className = "site-confirm";
    dialog.setAttribute("aria-labelledby", "site-confirm-title");
    dialog.innerHTML = `
      <h2 id="site-confirm-title">${escapeXml(title)}</h2>
      <p>${escapeXml(text)}</p>
      <div class="site-confirm-actions">
        <button type="button" class="primary${danger ? " danger" : ""}" id="site-confirm-yes">${escapeXml(confirmLabel)}</button>
        <button type="button" class="ghost" id="site-confirm-no">${escapeXml(cancelLabel)}</button>
      </div>
    `;
    document.body.appendChild(dialog);
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      if (dialog.open) dialog.close();
      dialog.remove();
      resolve(value);
    };
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      finish(false);
    });
    dialog.querySelector("#site-confirm-yes").addEventListener("click", () => finish(true));
    dialog.querySelector("#site-confirm-no").addEventListener("click", () => finish(false));
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) finish(false);
    });
    dialog.showModal();
    dialog.querySelector("#site-confirm-no").focus();
  });
}

// Asks before throwing away a running test or a full exam.
async function confirmLeave() {
  const resume = state.mode === "test" || Boolean(state.exam && state.mode !== "exam-results");
  const paused = resume ? pauseTimer() : false;
  if (state.exam && state.mode !== "exam-results") {
    const ok = await askConfirm(state.exam.demo
      ? { title: "לצאת מהמבחן לדוגמה?", text: "התוצאה לא תישמר.", confirmLabel: "יציאה" }
      : { title: "לצאת מהמבחן המלא?", text: "רק החלקים שכבר סיימת יישמרו.", confirmLabel: "יציאה" });
    if (!ok) {
      if (paused) startTimer();
      return false;
    }
    state.exam = null;
  } else if (state.mode === "test") {
    const answered = state.answers.filter((answer) => answer !== null).length;
    if (answered) {
      const ok = await askConfirm({
        title: "לצאת עכשיו?",
        text: "התשובות מהסבב הזה לא יישמרו.",
        confirmLabel: "יציאה",
      });
      if (!ok) {
        if (paused) startTimer();
        return false;
      }
    }
  }
  clearTimers();
  setTimeTrack(false);
  return true;
}

/* ---------- Tai ---------- */

function tai(pose, text, { size = "l", extra = "", action = null, mark = "" } = {}) {
  return `
    <div class="tai tai-${size} ${extra}">
      <span class="tai-figure">
        <img class="tai-img" src="assets/tai/${pose}.svg?v=33" alt="" />
        ${mark ? `<span class="tai-mark" aria-hidden="true">${mark}</span>` : ""}
      </span>
      <div class="tai-bubble" role="note">
        <span class="tai-name">טיי</span>
        <p class="tai-text">${text}</p>
        ${action ? `<button type="button" class="tai-go" id="${action.id}">${action.label}</button>` : ""}
      </div>
    </div>
  `;
}

const CATEGORY_GUIDES = {
  nabiya: {
    lead: "כאן קוראים את כללי ההשקיה של גינה קטנה, ועונים רק לפי מה שכתוב בהם.",
    rules: [
      "אין צורך בידע מוקדם. כל הכללים מופיעים במסמך.",
      "אם האדמה רטובה מספיק, מדלגים על ההפעלה ולא בודקים את המכלים.",
      "סדר הבדיקות קובע מה יציג המסך: הושלם, תזכורת, המתנה או דילוג.",
    ],
    approach: "סכמי על דף כמה מים מקבל כל צמח, מה מוסיפים החום והתוספות, סדר הבדיקות ומצבי המסך. אחר כך עברי על כל שאלה לפי אותו סדר.",
  },
  numbers: {
    lead: "מופיעה סדרת מספרים, וצריך למצוא את המספר הבא.",
    rules: [
      "החוק יכול להיות חיבור, חיסור, כפל, או שילוב שלהם.",
      "לפעמים שתי סדרות שזורות זו בזו.",
      "בודקים את כל הסדרה, לא רק את שני המספרים האחרונים.",
    ],
    approach: "חשבי את ההפרשים בין איברים סמוכים. אם אין חוק קבוע, בדקי כפל, או פצלי לאיברים במקומות הזוגיים והאי־זוגיים.",
  },
  shapes: {
    lead: "סדרת צורות מתקדמת לפי כמה חוקים במקביל, וצריך לבחור את הצורה הבאה.",
    rules: [
      "כל תכונה יכולה להשתנות בנפרד: סוג הצורה, מיקום, סיבוב, צבע, גודל וכמות.",
      "המסיחים דומים מאוד לצורה הנכונה.",
      "חוק אחד נכון לא מספיק אם תכונה אחרת לא מתאימה.",
    ],
    approach: "עקבי אחרי תכונה אחת בכל פעם לאורך כל הסדרה. רק אפשרות שמתאימה לכל התכונות היא התשובה.",
  },
  diagram: {
    lead: "התרשים מראה מה כל צורה עושה למחרוזת אותיות.",
    rules: [
      "כל צורה מייצגת פעולה: למשל היפוך, הזזה או החלפה.",
      "מפעילים את הפעולות לפי הסדר שבתרשים.",
      "עונים בדיוק לפי מה שהשאלה ביקשה.",
    ],
    approach: "פענחי קודם מה כל צורה עושה על דוגמה קצרה. אחר כך הפעילי את הפעולות על המילה לפי הסדר, בלי לדלג על שלב.",
  },
  syntax: {
    lead: "יש הוראה מדויקת על אותיות, מילים או חודשים, וצריך למצוא את הפריט הנכון.",
    rules: [
      "קוראים את ההוראה עד הסוף.",
      "שמים לב לתנאי, ולכיוון הספירה: מימין או משמאל.",
      "בוחרים את המילה או האות המדויקת ברשימה.",
    ],
    approach: "סמני באצבע את נקודת ההתחלה, וספרי לפי הכיוון שכתוב. אם יש תנאי, בדקי אותו לפני שבוחרים תשובה.",
  },
  pairs: {
    lead: "מופיעות שתי מחרוזות ארוכות, וצריך לקבוע אם הן זהות.",
    rules: [
      "זהות פירושה אותו רצף לכל האורך.",
      "הבדל של תו אחד כבר הופך אותן לשונות.",
      "כדאי להשוות מקטעים, לא רק את ההתחלה.",
    ],
    approach: "עברי על המחרוזות בקבוצות קצרות. ברגע שמופיע הבדל, אפשר לסמן שהן שונות.",
  },
  boxes: {
    lead: "מופיע מבנה של תיבות, וצריך לספור בכמה תיבות התיבה האדומה נוגעת.",
    rules: [
      "נגיעה נחשבת רק כשיש חפיפה של פאה שלמה.",
      "נגיעה בצלע או בפינה לא נספרת.",
      "סופרים מעל, מתחת, בצדדים ומאחור, לפי מה שרואים.",
    ],
    approach: "עברי על ששת הכיוונים סביב התיבה האדומה. תיבה מאחור נספרת כשהגג שלה צמוד לגג האדום באותו גובה.",
  },
  cubes: {
    lead: "מופיעה פריסה של קובייה, וצריך לבחור איזו קובייה אפשר לקבל ממנה.",
    rules: [
      "מקפלים כשהציורים פונים החוצה.",
      "פאות נגדיות בפריסה לא יכולות להופיע יחד בקובייה.",
      "סדר הפאות סביב פינה וכיוון הסימנים חייבים להתאים.",
    ],
    approach: "בחרי פאה מרכזית, וקפלי סביבה את השכנות. פסלי כל אפשרות שיש בה פאות נגדיות, סדר הפוך או סימן מסובב.",
  },
  matrix: {
    lead: "לוח של 3×3 עם צורות, וחסרה משבצת אחת.",
    rules: [
      "החוק יכול לפעול לאורך שורות, עמודות, או שניהם.",
      "בודקים בנפרד סוג צורה, כמות, מילוי, סיבוב ונקודות.",
      "לפעמים קווים מתחברים או מתבטלים בין משבצות.",
    ],
    approach: "בדקי רכיב אחד בכל פעם על פני השורות והעמודות. המשבצת החסרה צריכה להשלים את כל החוקים שנמצאו.",
  },
  grid: {
    lead: "בלוח מופיעים מספרים בערבוביה, ומספר אחד מהטווח חסר.",
    rules: [
      "כל המספרים בטווח אמורים להופיע פעם אחת.",
      "המספרים לא מסודרים לפי סדר.",
      "מחפשים את המספר שלא מופיע.",
    ],
    approach: "עברי על הטווח לפי הסדר, וסמני בראש או על דף כל מספר שכבר מצאת. המספר שנשאר הוא התשובה.",
  },
  "speed-numbers": {
    lead: "בכל סבב משווים זוגות של מספרים ארוכים, בזמן קצוב.",
    rules: [
      "זהים רק אם כל הספרות זהות ובאותו סדר.",
      "הבדל של ספרה אחת מספיק כדי לסמן שונים.",
      "הסבב כולו מוגבל בזמן.",
    ],
    approach: "השווי ספרה אחרי ספרה משמאל לימין. ברגע שיש הבדל, סמני שונים ועברי לזוג הבא.",
  },
  instructions: {
    lead: "יש שורת מילים, הוראה עם שני חישובים, וטבלת אותיות.",
    rules: [
      "סופרים את המילים לפי הסדר שבהוראה.",
      "מחשבים שני הפרשים של מספר אותיות, ובודקים אם הם שווים.",
      "לפי התוצאה בוחרים תא בטבלה, ומסמנים את השורה שלו.",
    ],
    approach: "חשבי קודם את שני ההפרשים. רק אחר כך פתחי את הטבלה, מצאי את התא לפי ההוראה, ובחרי את השורה.",
  },
  solids: {
    lead: "מופיעה פריסה של גוף תלת־ממדי, וארבע צורות מוכנות.",
    rules: [
      "מקפלים לאורך הקווים המשותפים.",
      "רק צורה אחת יכולה להתקבל מהפריסה.",
      "בודקים אילו פאות נפגשות, ובאיזה כיוון.",
    ],
    approach: "בחרי פאה בולטת בפריסה, וקפלי סביבה. פסלי צורה שבה פאה נמצאת בצד הלא נכון או בכיוון הפוך.",
  },
  analogies: {
    lead: "מופיע זוג מילים לדוגמה, וצריך למצוא זוג עם אותו יחס.",
    rules: [
      "מחפשים את סוג הקשר, לא רק עולם תוכן דומה.",
      "היחס יכול להיות חלק־שלם, סיבה, כלי, דרגה ועוד.",
      "זוג מאותו נושא לא תמיד שומר על אותו יחס.",
    ],
    approach: "נסחי במשפט קצר את היחס בזוג העליון. אחר כך בדקי איזו אפשרות מקיימת בדיוק את אותו משפט.",
  },
  ratios: {
    lead: "הכמות משתנה, אבל היחס בין החלקים נשאר קבוע.",
    rules: [
      "קודם מחשבים את הסכום המקורי.",
      "מוצאים פי כמה הכמות גדלה או קטנה.",
      "מכפילים רק את החלק ששאלו עליו.",
    ],
    approach: "חברי את החלקים הישנים, חשבי את יחס השינוי, והכפילי את החלק המבוקש. בלי מחשבון, כדאי לעבוד עם חצאים, שלישים ורבעים.",
  },
};

function categoryGuideHtml(section) {
  const guide = section.guide || CATEGORY_GUIDES[section.id];
  const text = section.knowledge ? pcText : (value) => value;
  if (!guide) return "";
  return `
    <div class="tai-guide" id="tai-guide">
      <div class="tai-guide-card" role="dialog" aria-modal="true" aria-labelledby="tai-guide-title">
        ${tai("think", guide.lead, { extra: "tai-pop", mark: "?" })}
        <div class="tai-guide-copy">
          <h2 id="tai-guide-title">${section.title}</h2>
          <h3>החוקים</h3>
          <ul>${guide.rules.map((rule) => `<li>${text(rule)}</li>`).join("")}</ul>
          <h3>איך ניגשים</h3>
          <p>${text(guide.approach)}</p>
          <button type="button" class="primary" id="tai-guide-close">הבנתי, להמשך</button>
        </div>
      </div>
    </div>
  `;
}

function bindCategoryGuide() {
  const overlay = document.getElementById("tai-guide");
  const close = document.getElementById("tai-guide-close");
  if (!overlay || !close) return;
  const dismiss = () => overlay.remove();
  close.addEventListener("click", dismiss);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) dismiss();
  });
  close.focus({ preventScroll: true });
}

function suggestionAction(suggestion) {
  if (!suggestion.sectionId) return null;
  const section = SECTIONS.find((item) => item.id === suggestion.sectionId);
  if (!section) return null;
  return { id: "tai-go", label: `ל„${section.title}” ←`, sectionId: section.id };
}

function homeSuggestion(history) {
  const practice = history.filter(isPracticeRow);
  if (!practice.length) {
    return { text: "היי, אני טיי. רוצה להתחיל בקטגוריה אחת? עשר שאלות, לגמרי בלי לחץ.", sectionId: SECTIONS[1]?.id || SECTIONS[0].id };
  }
  const today = new Date().toDateString();
  const todayCount = practice.filter((row) => new Date(row.at).toDateString() === today).length;
  const untried = SECTIONS.find((section) => !practice.some((row) => row.sectionId === section.id));
  if (todayCount >= 4) {
    return { text: `כבר הספקת ${todayCount} סבבים היום! עוד אחד קטן, או שאולי הגיע הזמן להפסקה?`, sectionId: null };
  }
  if (untried) {
    return { text: `את „${untried.title}” עוד לא פתחת. מה אומרת, ננסה היום?`, sectionId: untried.id };
  }
  const weakest = SECTIONS
    .map((section) => ({ section, best: sectionBest(section.id, practice) }))
    .sort((a, b) => a.best.percent - b.best.percent)[0];
  return {
    text: `השיא שלך ב„${weakest.section.title}” עומד על ${weakest.best.percent}%. בא לך לנסות לשבור אותו?`,
    sectionId: weakest.section.id,
  };
}

function resultMessage({ percent, prevBest, skipped, total }) {
  if (prevBest !== null && percent > prevBest) {
    return { pose: "cheer", text: `שיא חדש! קפצת מ־${prevBest}% ל־${percent}%. תענוג לראות את זה.` };
  }
  if (percent >= 85) {
    return {
      pose: "cheer",
      text: "חדות מרשימה. בדיוק ככה מגיעות מוכנות למבחן.",
    };
  }
  if (percent >= PASS_PERCENT) return { pose: "cheer", text: "אחלה סבב! עוד אחד כזה, ואפשר לקחת הפסקה בראש שקט." };
  if (skipped > total / 3) {
    return { pose: "think", text: "לא מעט שאלות נשארו ריקות. טיפ קטן להבא: לא מתעכבים על שאלה עקשנית, מדלגים וחוזרים בסוף." };
  }
  return { pose: "think", text: "הכול בסדר, ככה לומדים. ההסברים מחכים לך מתחת לשאלות האדומות." };
}

/* ---------- global listeners ---------- */

homeBtn.addEventListener("click", async () => {
  if (await confirmLeave()) showEntry();
});

nav.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-nav]");
  if (!button || !(await confirmLeave())) return;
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

// Keyboard: 1-8 or א-ח pick an answer, arrows move between questions, Enter continues.
document.addEventListener("keydown", (event) => {
  if (document.getElementById("site-confirm")) return;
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

// Accounts and history live on the site's own server (MongoDB). This page keeps a copy
// in memory until it reloads. Without the server only the sample exam works.
const AUTH_ENABLED = true;
const AUTH_TIMEOUT_MS = 8000;
const URL_PARAMS = new URLSearchParams(window.location.search);
const account = {
  ready: false,
  failed: false,
  user: null,
  practiced: new Set(), // topics with a saved practice round, also ones older than the rounds kept in the history
  view: "signin",
  resetToken: window.location.pathname === "/reset" ? URL_PARAMS.get("token") : null,
  notice: URL_PARAMS.get("verify") === "invalid"
    ? "קישור האימות כבר לא בתוקף. התחברי, ונשלח לך אחד חדש."
    : URL_PARAMS.get("verify") === "done"
      ? "המייל אומת! אפשר לחזור למסך שבו נרשמת ולהמשיך משם, או להתחבר כאן."
      : "",
  // Coming back from SUMIT's payment page: ?payment=success (with OG-PaymentID) or ?payment=cancel.
  payment: ["success", "cancel"].includes(URL_PARAMS.get("payment"))
    ? { result: URL_PARAMS.get("payment"), paymentId: URL_PARAMS.get("OG-PaymentID") || undefined }
    : null,
  paymentNote: "",
};
// Always back to "/" itself, never to a path taken from the address.
if (window.location.pathname !== "/" || window.location.search) window.history.replaceState(null, "", "/");

const AUTH_ERRORS = {
  email_taken: "כבר יש לך חשבון עם המייל הזה. אפשר להיכנס ישר, או לאפס סיסמה אם שכחת.",
  invalid_email: "נראה שכתובת המייל לא תקינה. שווה לבדוק שאין שגיאת הקלדה.",
  weak_password: "הסיסמה קצרה מדי, צריך לפחות 8 תווים.",
  name_required: "כתבי כאן שם מלא: שם פרטי ושם משפחה.",
  age_required: "כתבי כאן את הגיל שלך במספר, למשל 24.",
  bad_credentials: "המייל או הסיסמה לא מסתדרים. נסי שוב.",
  too_many_requests: "נרשמו יותר מדי ניסיונות ברצף. קחי כמה דקות ונסי שוב.",
  network: "נראה שאין חיבור לאינטרנט. בדקי את הרשת ונסי שוב.",
  invalid_token: "הקישור הזה כבר לא בתוקף. אפשר לבקש חדש, זה עניין של שנייה.",
  google_not_configured: "הכניסה עם Google עוד לא זמינה כאן. בינתיים אפשר להיכנס או להירשם עם מייל.",
  blocked: "החשבון הזה חסום כרגע. אם נראה לך שזו טעות, כתבי לנו דרך „צור קשר”.",
  google_failed: "הכניסה עם Google לא הצליחה הפעם. נסי שוב בעוד רגע.",
  already_subscribed: "המנוי שלך כבר פעיל. רענני את העמוד, ואפשר להתחיל.",
  checkout_unavailable: "התשלום באשראי לא זמין כרגע. נסי שוב מאוחר יותר, או כתבי לנו דרך „צור קשר”.",
  checkout_failed: "לא הצלחנו לפתוח את דף התשלום. לא בוצע חיוב, ואפשר לנסות שוב בעוד רגע.",
  invalid_phone: "נראה שמספר הטלפון לא תקין. שווה לבדוק, או להשאיר את השדה ריק.",
  session_replaced: "החשבון שלך נפתח ממקום אחר, ולכן יצאת ממנו כאן. אפשר להיות מחוברת רק ממקום אחד בכל פעם. אם זו לא היית את, כדאי לאפס את הסיסמה.",
  not_signed_in: "נראה שיצאת מהחשבון. התחברי שוב, ונמשיך מאיפה שעצרנו.",
  too_many_devices: "החשבון שלך כבר פתוח בשלושה מכשירים אחרים. אפשר להיכנס מאחד מהם.",
};

function authErrorText(error) {
  if (!error) return "";
  return AUTH_ERRORS[error.code] || "משהו השתבש בדרך. נסי שוב בעוד רגע.";
}

window.onAuthChange = async (user) => {
  account.ready = true;
  account.failed = false;
  account.user = user;
  // Back from SUMIT. The subscription opens only after the server checked the payment with SUMIT.
  let paid = false;
  const back = account.payment;
  account.payment = null;
  if (back && user?.verified) {
    if (back.result === "cancel") account.paymentNote = "התשלום בוטל ולא בוצע חיוב. אפשר לנסות שוב מתי שנוח.";
    else if (!user.access) {
      showLoading();
      const fresh = await window.Auth.confirmPayment(back.paymentId);
      if (fresh?.access) {
        user = fresh;
        account.user = fresh;
        paid = true;
      } else {
        account.paymentNote = "התשלום עוד לא אושר אצלנו. אם הוא עבר, המנוי ייפתח לבד בדקות הקרובות ויישלח אלייך מייל, ואין צורך לשלם שוב.";
      }
    }
  }
  if (user && user.verified) {
    const practice = hasAccess() ? ensurePractice() : null; // on its way while the history loads
    const profile = upsertAccountProfile({ uid: user.id, name: user.name, email: user.email });
    if (hasAccess()) {
      try {
        // The server holds the history. Rows from this visit that have not gone up yet go up now.
        const [{ rows, practiced }, seen] = await Promise.all([
          window.Auth.history.load(),
          window.Auth.seen.load().catch(() => null), // without it the draw is simply random
        ]);
        if (seen) setSeen(seen);
        account.practiced = new Set(practiced);
        const missing = mergeServerHistory(profile.id, rows);
        if (missing.length) window.Auth.history.save(missing.slice(-50)).catch(() => {});
      } catch {
        /* offline: keep this browser's copy */
      }
    }
    await practice; // if it failed, the practice screens try again (lockedScreen)
  } else {
    account.practiced = new Set();
    clearActiveProfile();
  }
  // Never pull someone out of a question screen, a running exam or the demo.
  if (FOCUS_MODES.has(state.mode) || state.exam) return;
  if (paid) showPaymentDone();
  else showEntry();
};

// The account was opened somewhere else: this page signs out, also in the middle of a round or an exam.
// Finished rounds are already on the server. The one that is open now is lost.
window.onSessionReplaced = () => {
  account.ready = true;
  account.failed = false;
  account.user = null;
  account.practiced = new Set();
  account.view = "signin";
  account.notice = AUTH_ERRORS.session_replaced;
  clearActiveProfile();
  document.getElementById("site-confirm")?.remove();
  if (state.exam?.demo) return; // open to everyone, so it goes on
  showEntry();
};

// This device is not one of the account's three (server/devices.js): from a sign-in, or in the middle of a visit
// after the list was reset and filled by other devices.
window.onDeviceLimit = (info) => {
  account.ready = true;
  account.failed = false;
  account.user = null;
  account.practiced = new Set();
  account.view = "signin";
  clearActiveProfile();
  document.getElementById("site-confirm")?.remove();
  if (state.exam?.demo) return;
  showDeviceLimit(info);
};

function showDeviceLimit({ deviceToken, maxDevices = 3 } = {}) {
  clearTimers();
  state.exam = null;
  setScreen("welcome");
  setTimeTrack(false);
  setTopSide("");
  app.innerHTML = `
    <section class="sheet verify-card">
      ${tai("think", "המכשיר הזה עוד לא מוכר לי, ואין לו מקום פנוי בחשבון שלך.", { size: "s" })}
      <h1>החשבון כבר פתוח ב־${maxDevices} מכשירים</h1>
      <p>כל מנוי אפשר לפתוח בעד ${maxDevices} מכשירים שונים, והחשבון שלך כבר פתוח בשלושה אחרים.<br>שימי לב להיכנס מהדפדפן שבו התחברת בעבר לחשבון.</p>
      <p class="muted">החלפת מכשיר? שלחי לנו כאן בקשה, ונפנה לך מקום.<br>תזכורת: גלישה בסתר או ניקוי נתוני הגלישה נספרים כמכשיר חדש.</p>
      ${deviceToken ? `
      <form class="auth-form" id="devices-form" novalidate>
        <label class="field"><span>סיבה אחרת? כתבי לנו ונדאג שיטופל</span><textarea name="note" rows="3" maxlength="1000" placeholder="למשל: החלפתי טלפון"></textarea></label>
        <p class="auth-error" id="auth-error" role="alert" hidden></p>
        <p class="auth-ok" id="auth-ok" role="status" hidden></p>
        <button type="submit" class="primary wide">שלחו בקשה לפינוי מקום</button>
      </form>` : `<p class="muted">כדי לשלוח בקשה לפינוי מקום, התחברי שוב מהמכשיר הזה.</p>`}
      <button type="button" class="link-btn" id="back-signin">חזרה לכניסה</button>
    </section>
  `;
  document.getElementById("back-signin").addEventListener("click", () => showWelcome("signin"));
  const form = document.getElementById("devices-form");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const submit = form.querySelector("[type=submit]");
    runAuth(submit, async () => {
      await window.Auth.requestDeviceReset(deviceToken, String(new FormData(form).get("note") || ""));
      form.querySelector("textarea").disabled = true;
      submit.hidden = true;
      const ok = document.getElementById("auth-ok");
      ok.hidden = false;
      ok.textContent = "הבקשה נשלחה! נחזור אלייך בהקדם, ואחרי שנפנה מקום אפשר יהיה להיכנס גם מכאן.";
    });
  });
}

// Leaving in the middle of a round still saves the questions met in it.
window.addEventListener("pagehide", flushSeen);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") flushSeen();
});

window.onAuthFailed = () => {
  account.ready = true;
  account.failed = true;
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
  if (account.resetToken) {
    showNewPassword();
    return;
  }
  if (account.failed) {
    if (getActiveProfile()) showHome();
    else showWelcome();
    return;
  }
  if (account.user && !account.user.verified) {
    showVerify();
    return;
  }
  if (account.user && getActiveProfile()) {
    // Google and older accounts never met the question in the sign-up form.
    if (account.user.askAge) showAge();
    else showHome();
    return;
  }
  showWelcome();
}

function showLoading() {
  setScreen("welcome");
  setTimeTrack(false);
  setTopSide("");
  app.innerHTML = `<section class="loading-screen" aria-busy="true">${tai("sleep", "רק רגע, בודקת מי כאן…", { size: "s" })}</section>`;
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
    <p class="greet-sub welcome-sub">תרגול קוגניטיבי לפי נושאים, עם טיימר ו<em>מעקב</em> התקדמות.</p>

    <div class="welcome-grid">
      <section class="sheet auth-card" id="auth-card">${authCardHtml(view)}</section>
      <div class="welcome-side">
        ${tai("pencil", "היי, אני טיי. אפשר להתחבר לחשבון, או להתחיל ממבחן קצר לדוגמה בלי להירשם.", { size: "s" })}
        ${demoCardHtml()}
      </div>
    </div>
    ${topicsOverviewHtml()}
  `;
  bindAuthCard();
  document.getElementById("demo-btn").addEventListener("click", showDemoIntro);
}

// What the topics train, for the overview on the sign-in and subscription pages.
const TOPIC_GROUPS = [
  { title: "מספרים", text: "לזהות חוקיות, לחשב יחסים ולתפוס כל ספרה שזזה.", ids: ["numbers", "ratios", "grid", "speed-numbers"] },
  { title: "צורות ומרחב", text: "לדמיין קיפול וסיבוב, ולראות את החוק שמאחורי הציור.", ids: ["shapes", "matrix", "cubes", "solids", "boxes"] },
  { title: "מילים והיגיון", text: "לקרוא הוראות עד הסוף, לשים לב לפרטים ולהסיק מסקנות.", ids: ["analogies", "syntax", "pairs", "diagram", "instructions", "nabiya"] },
  { title: "ידע במחשבים", text: "ללמוד מדף זיכרון קצר, ואז לבדוק מה נשאר בראש.", ids: ["networks", "hardware", "csharp"] },
];

// All the topics on one open page, by what they train. Only to look at: nothing here is a button.
function topicsOverviewHtml() {
  const grouped = new Set(TOPIC_GROUPS.flatMap((group) => group.ids));
  const others = SECTIONS.filter((section) => !grouped.has(section.id));
  const groups = TOPIC_GROUPS.map((group) => ({ ...group, sections: group.ids.map((id) => SECTIONS.find((section) => section.id === id)).filter(Boolean) }));
  // A topic that was added to the site and has no group yet still shows up.
  if (others.length) groups.push({ title: "ועוד", text: "נושאים נוספים לתרגול.", sections: others });
  return `
    <section class="topics" id="topics" aria-labelledby="topics-title">
      <header class="topics-head">
        <h2 id="topics-title">מה מחכה לך בפנים?</h2>
        <p>האתר מכיל <b>${SECTIONS.length}</b> נושאים שונים. בכל אחד מהנושאים מתחילים עם דוגמאות פשוטות והסבר כללי, ומשם עוברים לתרגול אמיתי עם טיימר.</p>
      </header>
      ${groups.map((group) => `
        <div class="topics-row">
          <div class="topics-about">
            <h3>${group.title}</h3>
            <p>${group.text}</p>
          </div>
          <ul>
            ${group.sections.map((section) => `<li><img src="assets/icons/${section.id}.svg" alt="" width="64" height="64" /><span>${section.title}</span></li>`).join("")}
          </ul>
        </div>
      `).join("")}
    </section>
  `;
}

function authCardHtml(view) {
  const failed = account.failed || !window.Auth
    ? `<p class="auth-note setup-note" role="note">כרגע אין חיבור לשרת של האתר, אז אי אפשר להתחבר. נסי לרענן בעוד רגע. בינתיים אפשר לעשות את המבחן לדוגמה.</p>`
    : account.notice
      ? `<p class="auth-error" role="alert">${account.notice}</p>`
      : "";

  if (view === "reset") {
    return `
      <h2>איפוס סיסמה</h2>
      <p class="muted">נשלח אלייך קישור לאיפוס הסיסמה לכתובת המייל של החשבון.</p>
      ${failed}
      <form class="auth-form" id="auth-form" data-view="reset" novalidate>
        <label class="field"><span>מייל</span><input type="email" name="email" autocomplete="email" dir="ltr" required /></label>
        <p class="auth-error" id="auth-error" role="alert" hidden></p>
        <p class="auth-ok" id="auth-ok" role="status" hidden></p>
        <button type="submit" class="primary wide">שלחו לי קישור</button>
      </form>
      <button type="button" class="link-btn" data-auth-view="signin">חזרה לכניסה</button>
    `;
  }

  const signup = view === "signup";
  return `
    <div class="auth-tabs" role="tablist">
      <button type="button" role="tab" class="${signup ? "" : "active"}" aria-selected="${!signup}" data-auth-view="signin">התחברות</button>
      <button type="button" role="tab" class="${signup ? "active" : ""}" aria-selected="${signup}" data-auth-view="signup">הרשמה</button>
    </div>
    ${failed}
    <div class="google-slot" id="google-slot">
      <button type="button" class="google-btn" id="google-btn">${googleMark()}<span>${signup ? "הרשמה עם Google" : "התחברות עם Google"}</span></button>
    </div>
    <div class="or-line"><span>או עם כתובת מייל</span></div>
    <form class="auth-form" id="auth-form" data-view="${view}" novalidate>
      ${signup ? `<label class="field"><span>שם מלא</span><input name="name" autocomplete="name" maxlength="40" placeholder="שם פרטי ושם משפחה" required /></label>
      ${ageField("מה הגיל שלך?")}` : ""}
      <label class="field"><span>מייל</span><input type="email" name="email" autocomplete="email" dir="ltr" required /></label>
      <label class="field"><span>סיסמה</span>${passwordInput(`name="password" autocomplete="${signup ? "new-password" : "current-password"}" dir="ltr" minlength="${signup ? 8 : 1}" required`)}${signup ? `<small>לפחות 8 תווים</small>` : ""}</label>
      <p class="auth-error" id="auth-error" role="alert" hidden></p>
      <button type="submit" class="primary wide">${signup ? "יצירת חשבון" : "כניסה"}</button>
    </form>
    ${signup
      ? `<p class="auth-note">מיד אחרי ההרשמה יחכה לך מייל אימות. אחרי שתלחצי על הקישור, אפשר לבקש מנוי ל־90 יום ולהתחיל לתרגל.</p>`
      : `<button type="button" class="link-btn" data-auth-view="reset">שכחתי את הסיסמה</button>`}
  `;
}

function bindAuthCard() {
  const card = document.getElementById("auth-card");
  card.querySelectorAll("[data-auth-view]").forEach((button) => {
    button.addEventListener("click", () => {
      account.view = button.dataset.authView;
      account.notice = "";
      card.innerHTML = authCardHtml(account.view);
      bindAuthCard();
      card.querySelector("input")?.focus();
    });
  });

  // Without a Google client id on the server, the button only explains that it's off.
  document.getElementById("google-btn")?.addEventListener("click", () => {
    showAuthError(AUTH_ERRORS.google_not_configured);
  });
  mountGoogleButton(document.getElementById("google-slot"), account.view === "signup");

  const form = document.getElementById("auth-form");
  bindAgeField(form);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const email = String(data.email || "").trim();
    const view = form.dataset.view;
    const submit = form.querySelector("[type=submit]");

    if (view === "reset") {
      if (!email) return showAuthError("חסרה כתובת מייל.");
      runAuth(submit, async () => {
        await window.Auth.resetPassword(email);
        // Same answer whether or not the address has an account.
        const ok = document.getElementById("auth-ok");
        ok.hidden = false;
        ok.textContent = "אם קיים חשבון עם המייל הזה, הקישור לאיפוס כבר בדרך אלייך.";
      });
      return;
    }

    if (view === "signup") {
      const name = String(data.name || "").trim().replace(/\s+/g, " ");
      if (name.split(" ").length < 2 || name.length < 4) return showAuthError("כתבי כאן שם מלא: שם פרטי ושם משפחה.");
      const age = readAge(data.age);
      if (!age) return showAuthError(AUTH_ERRORS.age_required);
      if (!email) return showAuthError("חסרה כתובת מייל.");
      if (String(data.password || "").length < 8) return showAuthError("הסיסמה צריכה להכיל לפחות 8 תווים.");
      runAuth(submit, () => window.Auth.signUp(name, age, email, data.password));
      return;
    }

    if (!email || !data.password) return showAuthError("צריך למלא גם מייל וגם סיסמה.");
    runAuth(submit, () => window.Auth.signIn(email, data.password));
  });
}

// A password field with an eye button that shows or hides what was typed.
const EYE_OPEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_SHUT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 20 20 4"/></svg>';

function passwordInput(attrs) {
  return `<span class="pw-wrap"><input type="password" ${attrs} /><button type="button" class="pw-toggle" aria-label="הצגת הסיסמה" aria-pressed="false">${EYE_OPEN}</button></span>`;
}

document.addEventListener("click", (event) => {
  const button = event.target.closest(".pw-toggle");
  if (!button) return;
  event.preventDefault();
  const input = button.parentElement.querySelector("input");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  button.setAttribute("aria-pressed", String(show));
  button.setAttribute("aria-label", show ? "הסתרת הסיסמה" : "הצגת הסיסמה");
  button.innerHTML = show ? EYE_SHUT : EYE_OPEN;
  input.focus({ preventScroll: true });
});

let googleScript = null;

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  googleScript ||= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = resolve;
    script.onerror = () => {
      googleScript = null;
      reject(new Error("google script"));
    };
    document.head.appendChild(script);
  });
  return googleScript;
}

// Google's own sign-in button, once the server has a Google client id.
async function mountGoogleButton(slot, signup) {
  const clientId = window.Auth?.googleClientId;
  if (!slot || !clientId) return;
  try {
    await loadGoogleScript();
  } catch {
    return;
  }
  if (!slot.isConnected) return;
  window.google.accounts.id.initialize({
    client_id: clientId,
    ux_mode: "popup",
    callback: (response) => runAuth(slot, () => window.Auth.google(response.credential)),
  });
  slot.innerHTML = "";
  window.google.accounts.id.renderButton(slot, {
    theme: "outline",
    size: "large",
    shape: "rectangular",
    text: signup ? "signup_with" : "signin_with",
    locale: "he",
    width: Math.min(400, Math.max(200, slot.clientWidth || 320)),
  });
}

function showNewPassword() {
  clearTimers();
  setScreen("welcome");
  setTimeTrack(false);
  setTopSide("");
  app.innerHTML = `
    <section class="sheet verify-card">
      ${tai("pencil", "בחרי סיסמה חדשה, ומיד נכנסים.", { size: "s" })}
      <h1>סיסמה חדשה</h1>
      <form class="auth-form" id="new-password-form" novalidate>
        <label class="field"><span>סיסמה חדשה</span>${passwordInput(`name="password" autocomplete="new-password" dir="ltr" required`)}<small>לפחות 8 תווים</small></label>
        <label class="field"><span>הקלידי אותה שוב</span>${passwordInput(`name="again" autocomplete="new-password" dir="ltr" required`)}</label>
        <p class="auth-error" id="auth-error" role="alert" hidden></p>
        <button type="submit" class="primary wide">שמרי והיכנסי</button>
      </form>
      <button type="button" class="link-btn" id="back-signin">חזרה לכניסה</button>
    </section>
  `;
  const form = document.getElementById("new-password-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (String(data.password || "").length < 8) return showAuthError(AUTH_ERRORS.weak_password);
    if (data.password !== data.again) return showAuthError("שתי הסיסמאות לא תואמות. נסי להקליד שוב.");
    const token = account.resetToken;
    // Cleared first, so the sign-in that follows lands on the home page.
    account.resetToken = null;
    runAuth(form.querySelector("[type=submit]"), async () => {
      try {
        await window.Auth.setNewPassword(token, data.password);
      } catch (error) {
        account.resetToken = token;
        throw error;
      }
    });
  });
  document.getElementById("back-signin").addEventListener("click", () => {
    account.resetToken = null;
    showWelcome("signin");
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
    showAuthError("אין כרגע חיבור לשרת של האתר. רענני את העמוד ונסי שוב.");
    return;
  }
  showAuthError("");
  button.disabled = true;
  button.classList.add("busy");
  try {
    await action();
  } catch (error) {
    // After session_replaced the page already shows the sign-in card with the reason.
    if (error.code === "too_many_devices" && error.data?.deviceToken) showDeviceLimit(error.data);
    else if (error.code !== "session_replaced") showAuthError(authErrorText(error));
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
      ${tai("think", "נשאר רק לאמת את המייל, כדי לוודא שרק את נכנסת לחשבון שלך.", { size: "s" })}
      <h1>קפצי רגע למייל</h1>
      <p>שלחנו קישור אימות לכתובת <bdi class="mono">${escapeXml(email)}</bdi>. לחצי עליו במייל, ואז חזרי לכאן.</p>
      <p class="muted">לא רואה את המייל? שווה להציץ גם בספאם או בקידומי מכירות.</p>
      <p class="auth-error" id="auth-error" role="alert" hidden></p>
      <p class="auth-ok" id="auth-ok" role="status" hidden></p>
      <div class="actions">
        <button type="button" class="primary" id="verified-btn">אימתתי, אפשר להמשיך</button>
        <button type="button" class="ghost" id="resend-btn">שלחו לי שוב</button>
        <button type="button" class="link-btn" id="signout-btn">יציאה</button>
      </div>
    </section>
  `;

  document.getElementById("verified-btn").addEventListener("click", (event) => {
    runAuth(event.currentTarget, async () => {
      const user = await window.Auth.refresh();
      if (user && !user.verified) showAuthError("עוד לא קיבלנו את האימות. לחצי על הקישור שבמייל ונסי שוב.");
    });
  });
  document.getElementById("resend-btn").addEventListener("click", (event) => {
    const button = event.currentTarget;
    runAuth(button, async () => {
      await window.Auth.resendVerification();
      const ok = document.getElementById("auth-ok");
      ok.hidden = false;
      ok.textContent = "שלחנו קישור חדש. הקישור הקודם כבר לא פעיל.";
    }).then(() => {
      // A short pause between resends.
      button.disabled = true;
      setTimeout(() => { if (button.isConnected) button.disabled = false; }, 30000);
    });
  });
  document.getElementById("signout-btn").addEventListener("click", () => window.Auth?.signOut());
}

/* ---------- how old are you ---------- */

// A whole number between 10 and 120, or null. The server checks the same range.
function readAge(value) {
  const text = String(value || "").trim();
  const age = /^\d{1,3}$/.test(text) ? Number(text) : 0;
  return age >= 10 && age <= 120 ? age : null;
}

function ageField(label, value = "") {
  return `<label class="field"><span>${label}</span><input name="age" inputmode="numeric" maxlength="3" autocomplete="off" value="${value}" required /><small class="age-note" role="status" hidden>מתחת לגיל 18 נרשמים באישור הורה או אפוטרופוס.</small></label>`;
}

function bindAgeField(form) {
  const input = form.querySelector("input[name=age]");
  if (!input) return;
  const note = form.querySelector(".age-note");
  const update = () => {
    const age = readAge(input.value);
    note.hidden = !age || age >= 18;
  };
  input.addEventListener("input", update);
  update();
}

// One question. `back` is where to go from here: home, or the account page it was opened from.
function showAge(back = showHome) {
  clearTimers();
  setScreen("welcome");
  setTimeTrack(false);
  setTopSide("");
  const fromAccount = back === showAccount;
  app.innerHTML = `
    <section class="sheet verify-card">
      ${tai("pencil", fromAccount ? "השתנה משהו? מעדכנות וממשיכות." : "עוד שאלה אחת קטנה, וממשיכות.", { size: "s" })}
      <h1>מה הגיל שלך?</h1>
      <form class="auth-form" id="age-form" novalidate>
        ${ageField("גיל", account.user?.age || "")}
        <p class="auth-error" id="auth-error" role="alert" hidden></p>
        <button type="submit" class="primary wide">${fromAccount ? "שמרי" : "שמרי והמשיכי"}</button>
      </form>
      <button type="button" class="link-btn" id="age-later">${fromAccount ? "חזרה לחשבון" : "אולי אחר כך"}</button>
    </section>
  `;
  const form = document.getElementById("age-form");
  bindAgeField(form);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const age = readAge(new FormData(form).get("age"));
    if (!age) return showAuthError(AUTH_ERRORS.age_required);
    runAuth(form.querySelector("[type=submit]"), async () => {
      account.user = await window.Auth.setAge(age);
      if (form.isConnected) back();
    });
  });
  document.getElementById("age-later").addEventListener("click", () => {
    if (!fromAccount) {
      account.user.askAge = false;
      window.Auth.ageLater().catch(() => {}); // not saved: asked again on the next visit
    }
    back();
  });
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
  const open = hasAccess();
  const { subscriptionEndsAt: endsAt } = account.user;
  const subscription = open
    ? `עד ${formatLongDate(endsAt)}`
    : (endsAt ? `הסתיים ב־${formatLongDate(endsAt)}` : "עוד לא נפתח");

  app.innerHTML = `
    <section class="page-head profiles-head">
      <div>
        <h1>החשבון שלי</h1>
        <p class="muted">כל ההיסטוריה והגרפים נשמרים בחשבון שלך, כך שאפשר להמשיך בדיוק מאיפה שעצרת מכל מכשיר.</p>
      </div>
      ${open ? tai("cheer", rounds.length ? `כבר ${rounds.length} סבבים מאחורייך, קצב מעולה.` : "הכול מוכן, רק מחכה לסבב הראשון. נתחיל?", { size: "s" }) : ""}
    </section>

    <div class="badges account-badges">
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
              <span class="id-email" title="${escapeXml(profile.email)}"><bdi>${escapeXml(profile.email)}</bdi></span>
            </span>
            <span class="id-tag">${account.user.provider === "google" ? "Google" : "מייל מאומת"}</span>
          </span>
        </div>
      </div>
    </div>

    <dl class="account-facts${open ? "" : " locked"}">
      <div><dt>מנוי</dt><dd>${subscription}</dd></div>
      <div><dt>גיל</dt><dd>${account.user.age ? `<span class="mono">${account.user.age}</span> · ` : ""}<button type="button" class="link-btn" id="age-btn">${account.user.age ? "עדכון" : "הוספה"}</button></dd></div>
      ${open ? `
        <div><dt>סבבי תרגול</dt><dd class="mono">${rounds.length - exams.length}</dd></div>
        <div><dt>מבחנים מלאים</dt><dd class="mono">${exams.length}</dd></div>
        <div><dt>תרגול אחרון</dt><dd>${rounds.length ? formatShortDate(rounds[rounds.length - 1].at) : "-"}</dd></div>
      ` : ""}
    </dl>

    <div class="actions">
      ${adminLinkHtml("primary admin-link")}
      ${open ? "" : `<button type="button" class="primary" id="to-subscription">לבקשת מנוי</button>`}
      <button type="button" class="ghost" id="signout-btn">התנתקות</button>
    </div>
  `;
  document.getElementById("age-btn").addEventListener("click", () => showAge(showAccount));
  document.getElementById("to-subscription")?.addEventListener("click", showSubscription);
  document.getElementById("signout-btn").addEventListener("click", async () => {
    const ok = await askConfirm({
      title: "להתנתק מהחשבון?",
      text: "אפשר להתחבר שוב אחר כך עם אותו מייל.",
      confirmLabel: "התנתקות",
    });
    if (ok) window.Auth?.signOut();
  });
}

/* ---------- subscription ---------- */

// Signed in, but without a running subscription: the request form, and a look from above at what is inside.
// Nothing here opens a topic. The site's owner opens the subscription by hand, after the payment.
const SUBSCRIPTION_DAYS = 90;
const SUBSCRIPTION_PRICE = "49.90"; // in shekels; also PRICE in server/payments.js (what is charged) and server/pages.js (terms)
const LOCK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';

function showSubscription({ again = false } = {}) {
  clearTimers();
  state.sectionId = null;
  state.exam = null;
  setScreen("subscription");
  setTimeTrack(false);
  setProfileTop();
  const { subscriptionEndsAt: endsAt, subscriptionRequestedAt: requestedAt } = account.user;
  // Card payment, when the server takes it. Otherwise the request form, paid by hand.
  const card = Boolean(window.Auth?.checkoutAvailable);
  const waiting = !card && Boolean(requestedAt) && !again;
  const bubble = waiting
    ? "הבקשה שלך אצלנו. בינתיים אפשר להציץ למטה במה שמחכה לך בפנים."
    : endsAt
      ? "כיף לראות אותך שוב! למטה יש הצצה למה שמחכה לך בפנים."
      : "למטה יש הצצה למה שמחכה לך בפנים. עם מנוי הכול נפתח.";

  app.innerHTML = `
    <section class="page-head subscription-head">
      <div class="greet">
        <h1>שלום ${escapeXml(getActiveProfile().name)}.</h1>
        <p class="greet-sub">${endsAt
          ? `המנוי שלך הסתיים ב־${formatLongDate(endsAt)}. בא לך <em>להמשיך</em>?`
          : "נשאר רק לפתוח <em>מנוי</em>, ואפשר להתחיל לתרגל."}</p>
      </div>
    </section>

    <div class="welcome-grid">
      <section class="sheet auth-card">${card ? cardPaymentHtml() : waiting ? subscriptionWaitingHtml(requestedAt) : subscriptionFormHtml()}</section>
      <div class="welcome-side">
        ${tai(waiting ? "cheer" : "pencil", bubble, { size: "s", extra: "tai-peek", action: { id: "topics-go", label: "להציץ למטה ↓" } })}
        <section class="sheet demo-card">
          <p class="kicker">רכישת מנוי אישי</p>
          <h2>מנוי תקף ל${SUBSCRIPTION_DAYS} יום, וכולל את כל התכונות</h2>
          <p class="price"><bdi>${SUBSCRIPTION_PRICE} ₪</bdi> <b>מחיר היכרות</b> <span>תשלום חד פעמי</span></p>
          <ul class="included">
            <li>כל ${SECTIONS.length} הנושאים, עם דוגמאות, הסברים ורמות שונות</li>
            <li>מבחן מלא עם טיימר שמהווה סימולציה אמיתית</li>
            <li>גרפים והיסטוריה שנשמרים בחשבון שלך</li>
            <li>המנוי מיועד למשתמשת אחת, עם חיבור ממקום אחד בכל פעם</li>
          </ul>
        </section>
      </div>
    </div>

    ${topicsOverviewHtml()}
  `;
  document.getElementById("topics-go")?.addEventListener("click", () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("topics")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
  if (card) bindCardPayment();
  else if (waiting) bindSubscriptionWaiting();
  else bindSubscriptionForm();
}

// With card payment on: one button to SUMIT's secure page. The subscription opens as soon as the payment is confirmed.
function cardPaymentHtml() {
  const note = account.paymentNote;
  account.paymentNote = "";
  return `
    <h2>פתיחת מנוי</h2>
    <p class="muted">התשלום מתבצע בדף המאובטח של SUMIT, ופרטי הכרטיס לא עוברים דרך האתר ולא נשמרים בו. המנוי נפתח מיד אחרי התשלום.</p>
    <p class="subscription-for"><span>המנוי ייפתח לחשבון</span> <bdi>${escapeXml(account.user.email)}</bdi></p>
    ${note ? `<p class="auth-note" role="status">${note}</p>` : ""}
    <p class="auth-error" id="auth-error" role="alert" hidden></p>
    <button type="button" class="primary wide" id="pay-card">לתשלום מאובטח באשראי · <bdi>${SUBSCRIPTION_PRICE} ₪</bdi></button>
    <p class="muted pay-terms">אין ביטול לאחר פתיחת המנוי, למעט תקלה שמונעת שימוש בשירות. הרכישה כפופה ל<a href="/terms" target="_blank" rel="noopener">תנאי השימוש</a>.</p>
  `;
}

// Opening SUMIT's page takes a few seconds (our server, SUMIT, then the page itself), so the button says so and spins
// until the browser leaves. Back from SUMIT (a page kept in the browser's memory), it is a plain button again.
function bindCardPayment() {
  const button = document.getElementById("pay-card");
  const label = button.innerHTML;
  const reset = () => {
    button.innerHTML = label;
    button.disabled = false;
    button.classList.remove("busy", "paying");
    button.removeAttribute("aria-busy");
  };
  button.addEventListener("click", async () => {
    let leaving = false;
    button.innerHTML = `<span class="pay-spinner" aria-hidden="true"></span>מעבירות אותך לדף התשלום המאובטח…`;
    button.classList.add("paying");
    button.setAttribute("aria-busy", "true");
    await runAuth(button, async () => {
      const url = await window.Auth.startCheckout();
      leaving = true;
      window.location.assign(url);
    });
    if (!leaving) return reset();
    button.disabled = true; // runAuth let go of it, but the page is still on its way to SUMIT
    button.classList.add("busy");
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && button.isConnected) reset();
  }, { once: true });
}

// Paid, checked with SUMIT, and the subscription is open.
function showPaymentDone() {
  clearTimers();
  setScreen("subscription");
  setTimeTrack(false);
  setProfileTop();
  app.innerHTML = `
    <section class="page-head subscription-head">
      <div class="greet">
        <h1>תודה, ${escapeXml(getActiveProfile().name)}!</h1>
        <p class="greet-sub">המנוי שלך <em>פתוח</em> עד ${formatLongDate(account.user.subscriptionEndsAt)}.</p>
      </div>
    </section>
    <div class="welcome-grid">
      <section class="sheet auth-card">
        <h2>הכול מוכן</h2>
        <p>כל הנושאים, המבחן המלא והגרפים פתוחים בפנייך. הקבלה נשלחה למייל <bdi>${escapeXml(account.user.email)}</bdi>.</p>
        <div class="actions"><button type="button" class="primary" id="paid-go">יאללה, מתחילות</button></div>
      </section>
      <div class="welcome-side">${tai("cheer", "איזה כיף! בואי נתחיל.", { size: "s", extra: "tai-peek" })}</div>
    </div>
  `;
  document.getElementById("paid-go").addEventListener("click", () => showEntry());
}

function subscriptionFormHtml() {
  return `
    <h2>בקשה למנוי</h2>
    <p class="muted">יש לשלוח בקשה לפתיחת מנוי, ואנו נחזור אלייך עם פרטי תשלום.</p>
    <form class="auth-form" id="subscription-form" novalidate>
      <p class="subscription-for"><span>המנוי ייפתח לחשבון</span> <bdi>${escapeXml(account.user.email)}</bdi></p>
      <label class="field"><span>טלפון (לא חובה)</span><input type="tel" name="phone" autocomplete="tel" dir="ltr" maxlength="20" /><small>כדי שיהיה קל לתאם את התשלום. בלי טלפון נחזור אלייך במייל.</small></label>
      <label class="field"><span>משהו שחשוב לך להוסיף? (לא חובה)</span><textarea name="note" rows="3" maxlength="1000"></textarea></label>
      <p class="auth-error" id="auth-error" role="alert" hidden></p>
      <button type="submit" class="primary wide">שליחת בקשה למנוי</button>
    </form>
  `;
}

function bindSubscriptionForm() {
  const form = document.getElementById("subscription-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { phone, note } = Object.fromEntries(new FormData(form));
    runAuth(form.querySelector("[type=submit]"), () => window.Auth.requestSubscription(phone.trim(), note.trim()));
  });
}

function subscriptionWaitingHtml(requestedAt) {
  return `
    <h2>הבקשה נשלחה, תודה!</h2>
    <p>קיבלנו אותה ב־${formatLongDate(requestedAt)}. נחזור אלייך עם הדרך לשלם את מחיר ההיכרות, ${SUBSCRIPTION_PRICE} ₪, ואחרי התשלום המנוי ייפתח ל־${SUBSCRIPTION_DAYS} יום.</p>
    <p class="muted">כשהמנוי ייפתח נשלח מייל לכתובת <bdi>${escapeXml(account.user.email)}</bdi>.</p>
    <p class="auth-error" id="auth-error" role="alert" hidden></p>
    <div class="actions">
      <button type="button" class="primary" id="check-subscription">שילמתי, לבדוק אם נפתח</button>
      <button type="button" class="link-btn" id="request-again">לשלוח בקשה מעודכנת</button>
    </div>
  `;
}

function bindSubscriptionWaiting() {
  document.getElementById("check-subscription").addEventListener("click", (event) => {
    runAuth(event.currentTarget, async () => {
      const user = await window.Auth.refresh();
      if (user && !user.access) showAuthError("המנוי עוד לא נפתח. אם כבר שילמת, תני לנו רגע לעדכן ונסי שוב.");
    });
  });
  document.getElementById("request-again").addEventListener("click", () => showSubscription({ again: true }));
}

/* ---------- sample exam (no sign-up) ---------- */

// The questions are made ahead of time (DEMO_BANK, tools/practice.js), so the sample exam needs no practice code.
const DEMO_PER_SECTION = 5;

function demoSections() {
  return Object.keys(DEMO_BANK).map((id) => SECTIONS.find((section) => section.id === id)).filter(Boolean);
}

function demoTotalSeconds() {
  return demoSections().reduce((sum, section) => sum + demoSeconds(section.id), 0);
}

// The same questions every time: level 1, spread evenly over each bank. A fresh copy, since a round marks its questions.
function demoQuestions(sectionId) {
  return structuredClone(DEMO_BANK[sectionId] || []);
}

function examQuestionCount(section) {
  if (section.session) return section.session.exam.test;
  return DRAW.exam.test;
}

function demoSeconds(sectionId) {
  const section = SECTIONS.find((item) => item.id === sectionId);
  const full = EXAM_SECONDS[sectionId] || DEFAULT_TEST_SECONDS;
  const rows = section ? examQuestionCount(section) : DRAW.exam.test;
  return Math.max(30, Math.round((full * DEMO_PER_SECTION) / rows / 5) * 5);
}

function demoCardHtml() {
  const sections = demoSections();
  const total = demoTotalSeconds();
  return `
    <section class="sheet demo-card">
      <p class="kicker">לא נדרשת הרשמה</p>
      <h2>מבחן לדוגמה</h2>
      <p class="muted">במבחן לדוגמה נכללים ${sections.length} נושאים, עם ${DEMO_PER_SECTION} שאלות לכל נושא, אורך המבחן הוא כ־${Math.round(total / 60)} דקות.</p>
      <p class="muted">המבחן מכיל טעימה קצרה מכל החלקים עם טיימר פעיל, התוצאות לא נשמרות.</p>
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
  const sections = demoSections();
  const total = demoTotalSeconds();
  app.innerHTML = `
    <button type="button" class="back-link" id="back-entry">→ חזרה</button>
    <section class="sheet exam-intro">
      <p class="kicker">לא נדרשת הרשמה</p>
      <h1>מבחן לדוגמה</h1>
      <p class="muted">${sections.length} נושאים ברצף, ${DEMO_PER_SECTION} שאלות בכל נושא. השאלות קבועות, כדי שתוכלי לחזור ולהשוות תוצאות, ולכל חלק יש שעון משלו.</p>
      <ol class="exam-steps">
        ${sections.map((section, index) => `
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
          <span class="step-meta"><span class="mono">${DEMO_PER_SECTION * sections.length}</span> שאלות</span>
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

// Counts the sample exam on the server, without anything about the visitor (server/demo.js).
// "first": this browser finishes it for the first time, so the admin also sees how many people took it.
const DEMO_DONE_KEY = "testtay:demo-done";
function countDemo(event) {
  let first = false;
  if (event === "finish") {
    try {
      first = !localStorage.getItem(DEMO_DONE_KEY);
      localStorage.setItem(DEMO_DONE_KEY, "1");
    } catch { /* private mode: still counted as a run */ }
  }
  fetch("/api/demo", {
    method: "POST",
    keepalive: true,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, first }),
  }).catch(() => {});
}

function startDemoExam() {
  countDemo("start");
  state.level = "easy";
  state.exam = {
    level: "easy",
    demo: true,
    index: 0,
    sectionIds: demoSections().map((section) => section.id),
    results: [],
  };
  beginExamSection();
}

function finishDemoExam() {
  const exam = state.exam;
  countDemo("finish");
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
    ? "אחלה פתיחה! עם מנוי תוכלי לתרגל כל נושא לעומק ולראות איך את מתקדמת בגרפים."
    : `טעימה ראשונה מוצלחת. ${weakTitle ? `הייתי מתחילה דווקא מ„${weakTitle}”.` : ""} עם מנוי כל סבב נשמר אוטומטית.`;

  app.innerHTML = `
    <section class="results-top">
      <div class="results-hero">
        <h1 class="done-title">סיימת!</h1>
        <p class="done-sub">מבחן לדוגמה · <span class="mono">${totalCorrect}/${totalQuestions}</span> נכונות</p>
        ${tai(percent >= PASS_PERCENT ? "cheer" : "think", text, { size: "s" })}
        <div class="actions">
          ${signedIn
            ? `<button type="button" class="primary" id="demo-home">לתרגול לפי נושאים</button>`
            : `<button type="button" class="primary" id="demo-signup">${AUTH_ENABLED ? "להרשמה ולמנוי" : "יצירת פרופיל והתחלת תרגול"}</button>`}
          <button type="button" class="ghost" id="demo-again">לנסות שוב</button>
        </div>
      </div>
      ${receiptHtml({
        title: "מבחן לדוגמה",
        rows: exam.results.map((row) => [
          SECTIONS.find((section) => section.id === row.sectionId)?.title || row.sectionId,
          `${row.correct}/${row.total}`,
        ]).concat([["זמן כולל", formatClock(totalSeconds)]]),
        total: `${percent}%`,
        stamp: percent >= PASS_PERCENT ? "עברת!" : null,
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
        <h1>מי יושבת לתרגל היום?</h1>
        <p class="muted">לכל פרופיל יש היסטוריה וגרפים משלו, שנשמרים רק במכשיר הזה.</p>
      </div>
      ${tai("pencil", profiles.length ? "בחרי כרטיס, ונמשיך בדיוק מאיפה שעצרנו." : "היי, אני טיי. איך לקרוא לך?", { size: "s" })}
    </section>

    ${profiles.length ? `<div class="badges">${profiles.map((profile) => idBadge(profile, active)).join("")}</div>` : ""}

    <form class="new-profile" id="profile-form" autocomplete="off">
      <label for="profile-name">${profiles.length ? "פרופיל חדש" : "השם שלך"}</label>
      <div class="new-profile-row">
        <input id="profile-name" name="name" maxlength="24" placeholder="למשל: נועה" required />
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
    button.addEventListener("click", async () => {
      const profile = profiles.find((item) => item.id === button.dataset.deleteProfile);
      if (!profile) return;
      const ok = await askConfirm({
        title: `למחוק את הפרופיל „${profile.name}”?`,
        text: "כל ההיסטוריה שלו תימחק, ואי אפשר לשחזר את זה אחר כך.",
        confirmLabel: "מחיקה",
        danger: true,
      });
      if (!ok) return;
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
            <span>${rounds.length ? `${rounds.length} סבבים · אחרון ${formatShortDate(last.at)}` : "עוד לא התחלנו"}</span>
          </span>
          ${isActive ? `<span class="id-tag">מחוברת</span>` : ""}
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
  if (lockedScreen(showHome)) return;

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
  const examSeconds = examTotalSeconds();
  const missing = topicsBeforeExam(history);
  const thinking = examTopics();
  const knowledge = SECTIONS.filter((section) => section.knowledge);
  const learned = knowledge.filter((section) => account.practiced.has(section.id) || sectionAttempts(section.id, history)).length;
  const card = (section) => categoryCard(section, SECTIONS.indexOf(section), history, suggestion.sectionId);

  app.innerHTML = `
    <section class="page-head home-head">
      <div class="greet">
        <h1>שלום ${escapeXml(profile.name)}.</h1>
        <p class="greet-sub">על מה בא לך להתאמן <em>היום</em>?</p>
      </div>
      ${tai("pencil", suggestion.text, { action: suggestionAction(suggestion) })}
    </section>

    <section class="exam-card">
      <div class="exam-card-copy">
        <p class="kicker">סימולציה</p>
        <h2>מבחן מלא</h2>
        <p class="muted">${examTopics().length} חלקים · ${examTotalQuestions()} שאלות · כ־${Math.round(examSeconds / 60)} דקות${lastExam ? ` · אחרון <span class="mono">${lastExam.percent}%</span>` : ""}</p>
        ${missing.length ? examLockHtml(missing) : ""}
      </div>
      <button type="button" class="primary" id="exam-btn"${missing.length ? ' disabled aria-describedby="exam-lock"' : ""}>יאללה למבחן</button>
    </section>

    <div class="row-head">
      <h2 class="h-sec">קטגוריות</h2>
      <span class="muted"><span class="mono">${thinking.length - missing.length}/${thinking.length}</span> נושאים תורגלו</span>
    </div>
    <p class="path-home">בכל נושא מתחילים בדוגמאות בלי לחץ, ורק אחר כך עוברים לשאלות עם שעון.</p>
    <div class="cat-grid">
      ${thinking.map(card).join("")}
    </div>

    <div class="row-head row-more">
      <h2 class="h-sec">ידע במחשבים</h2>
      <span class="muted"><span class="mono">${learned}/${knowledge.length}</span> נושאים תורגלו</span>
    </div>
    <p class="path-home">כאן יש גם חומר ללמוד: קוראים דף זיכרון קצר, ואז עוברים לדוגמאות ולשאלות.</p>
    <div class="cat-grid">
      ${knowledge.map(card).join("")}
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
  document.getElementById("tai-go")?.addEventListener("click", () => {
    if (suggestion.sectionId) showSectionLevels(suggestion.sectionId);
  });
  document.getElementById("exam-btn").addEventListener("click", showExamIntro);
}

function categoryCard(section, index, history, suggestedId) {
  const best = sectionBest(section.id, history);
  const latest = sectionLatest(section.id, history);
  const done = Boolean(best);
  const percent = done ? best.percent : 0;
  return `
    <button type="button" class="cat-card ${done ? "done" : ""}" data-section="${section.id}">
      <span class="cat-band">
        <span class="cat-num">${String(index + 1).padStart(2, "0")}</span>
        <img class="cat-icon" src="assets/icons/${section.id}.svg" alt="" />
      </span>
      <span class="cat-body">
        ${section.id === suggestedId ? `<span class="cat-flag">כיוון להיום</span>` : ""}
        <strong class="cat-title">${section.title}</strong>
        <span class="cat-blurb">${isolateMath(section.blurb)}</span>
        <span class="cat-progress ${done ? "done" : ""}">
          <span class="cat-progress-top">
            <span>${done ? `שיא · אחרון ${latest.percent}%` : "עוד לא תורגל"}</span>
            <span class="mono">${done ? `${percent}%` : "-"}</span>
          </span>
          <span class="meter" aria-hidden="true"><i style="width:${percent}%"></i></span>
        </span>
      </span>
    </button>
  `;
}

/* ---------- level picker ---------- */

function showSectionLevels(sectionId) {
  if (lockedScreen(() => showSectionLevels(sectionId))) return;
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
        <p class="muted">${isolateMath(section.blurb)}</p>
      </div>
    </section>

    ${pathCardHtml(section)}

    <div class="level-cards">
      ${LEVELS.map((level) => {
        const best = sectionBest(section.id, history, level.id);
        const latest = sectionLatest(section.id, history, level.id);
        const attempts = sectionAttempts(section.id, history, level.id);
        return `
          <button type="button" class="level-card ${best ? "done" : ""}" data-level="${level.id}">
            <span class="level-card-top"><strong>${section.levelTitles?.[level.id] || practiceSizeLabel(section, level.id)}</strong></span>
            ${section.levelTitles ? `<span class="level-note">${practiceSizeLabel(section, level.id)} · ${section.levelNotes[level.id]}</span>` : ""}
            <span class="level-meta">${formatMinutesLabel(sectionSeconds(section, level.id))}</span>
            <span class="level-stats">${best
              ? `שיא <b class="mono">${best.percent}%</b> · אחרון <b class="mono">${latest.percent}%</b> · ${attempts} סבבים`
              : "עוד לא ניסית את הסבב הזה"}</span>
            <span class="level-go">מתחילים בדוגמאות ←</span>
          </button>
        `;
      }).join("")}
    </div>

    <label class="check">
      <input type="checkbox" id="skip-examples" />
      <span>${practicedBefore ? "כבר מכירה את הנושא, נדלג על הדוגמאות" : "אם את כבר מכירה את הנושא, אפשר לדלג ישר לשאלות"}</span>
    </label>
    ${section.hasManual ? `<p class="note">לפני הדוגמאות קוראים כאן מסמך חוקים קצר, והוא יישאר פתוח לידך לאורך כל הדרך.</p>` : ""}
    ${section.knowledge ? `<p class="note">לפני הדוגמאות קוראים כאן דף זיכרון קצר. בדוגמאות אפשר לחזור אליו, ובשאלות עם השעון כבר לא.</p>` : ""}
    ${categoryGuideHtml(section)}
  `;

  const skipBox = document.getElementById("skip-examples");
  skipBox.addEventListener("change", () => {
    const label = skipBox.checked ? "ישר לשאלות ←" : "מתחילים בדוגמאות ←";
    app.querySelectorAll(".level-go").forEach((item) => {
      item.textContent = label;
    });
  });
  app.querySelectorAll("[data-level]").forEach((button) => {
    button.addEventListener("click", () => {
      openSection(sectionId, button.dataset.level, { skipExamples: skipBox.checked });
    });
  });
  document.getElementById("back-home").addEventListener("click", showHome);
  bindCategoryGuide();
}

/* ---------- full exam ---------- */

const EXAM_PREP = [
  { title: "מחשב, לא טלפון", text: "מומלץ מאוד להיבחן ממחשב ולא ממכשיר נייד, כדי לדמות את הבחינה האמיתית." },
  { title: "כוס מים לידך", text: "שימי מים בהישג יד, שלא תצטרכי לקום באמצע חלק." },
  { title: "רגע להירגע", text: "כמה נשימות עמוקות, כתפיים למטה. מתחילות בנחת." },
  { title: "אינטרנט יציב", text: "בדקי שהחיבור עובד טוב, כדי שהתוצאות יישמרו בסוף.", connection: true },
  { title: "טלפון על שקט", text: "סגרי התראות, ואם אפשר גם את הדלת." },
  { title: "דף ועט", text: "לחישובים ולסימונים. בלי מחשבון." },
  { title: "סוללה מלאה", text: "עדיף לחבר למטען, המבחן ארוך." },
];

const EXAM_RULES = [
  { title: "לכל חלק שעון משלו", text: "השעון מתחיל רק כשאת לוחצת." },
  { title: "בין החלקים השעון עומד", text: "זה הזמן לשתות, להתמתח ולנשום." },
  { title: "לא מרעננים את הדף", text: "אם תצאי באמצע, יישמרו רק החלקים שסיימת." },
];

function examPartSeconds(sectionId) {
  return roundToMinute(EXAM_SECONDS[sectionId] || DEFAULT_TEST_SECONDS);
}

function examTotalSeconds() {
  return examTopics().reduce((sum, section) => sum + examPartSeconds(section.id), 0);
}

function examTotalQuestions() {
  return examTopics().reduce((sum, section) => sum + examQuestionCount(section), 0);
}

// Most parts have the same number of questions; the others are named.
function examPartSizesText() {
  const usual = DRAW.exam.test;
  const others = examTopics().filter((section) => examQuestionCount(section) !== usual);
  if (!others.length) return `${usual} שאלות בכל חלק.`;
  return `${usual} שאלות בכל חלק, חוץ מ${others.map((section) => `„${section.title}” (${examQuestionCount(section)})`).join(", ")}.`;
}

// Some instructions mention the practice round's time, which is different in the exam.
function sectionInstruction(section) {
  return (state.exam && section.examInstruction) || section.instruction;
}

// The browser only knows whether there is a connection, not how stable it is.
function updateConnectionPill() {
  const pill = document.getElementById("connection-pill");
  if (!pill) return;
  const online = navigator.onLine !== false;
  pill.classList.toggle("off", !online);
  pill.textContent = online ? "יש חיבור לאינטרנט" : "נראה שאין חיבור כרגע";
}

window.addEventListener("online", updateConnectionPill);
window.addEventListener("offline", updateConnectionPill);

function showExamIntro() {
  if (lockedScreen(showExamIntro)) return;
  clearTimers();
  state.exam = null;
  setScreen("exam-intro");
  setTimeTrack(false);
  setProfileTop();
  const exams = loadHistory().filter((row) => row.kind === "exam");
  const missing = topicsBeforeExam();
  app.innerHTML = `
    <button type="button" class="back-link" id="back-home">→ חזרה</button>
    <section class="full-exam">
      <header class="fx-head">
        <div>
          <p class="kicker">סימולציה</p>
          <h1>מבחן מלא</h1>
          <p class="muted">כל נושאי החשיבה ברצף, עם שעון, כמו ביום האמיתי. דקה של הכנה עכשיו תחסוך לך לחץ אחר כך.</p>
        </div>
        ${tai("pencil", "מים לידך, נשימה עמוקה, ויאללה. את יודעת יותר ממה שנדמה לך.")}
      </header>

      <div class="fx-main">
        <section class="fx-prep" aria-labelledby="fx-prep-title">
          <span class="sticky-tape" aria-hidden="true"></span>
          <h2 id="fx-prep-title">לפני שמתחילים</h2>
          <p class="muted">סמני לעצמך מה כבר מוכן. אין חובה לסמן הכול.</p>
          <ul>
            ${EXAM_PREP.map((item) => `
              <li>
                <label>
                  <input type="checkbox" />
                  <span class="fx-prep-copy"><strong>${item.title}</strong><span>${item.text}</span></span>
                </label>
                ${item.connection ? `<span class="fx-pill" id="connection-pill" role="status"></span>` : ""}
              </li>
            `).join("")}
          </ul>
        </section>

        <div class="fx-side">
          <section class="fx-summary">
            <h2>המבחן בקצרה</h2>
            <dl>
              <div><dt>שאלות</dt><dd class="mono">${examTotalQuestions()}</dd></div>
              <div><dt>חלקים</dt><dd class="mono">${examTopics().length}</dd></div>
              <div><dt>דקות</dt><dd class="mono">${examTotalSeconds() / 60}</dd></div>
            </dl>
            <p>${examPartSizesText()} פני לעצמך כשעה וחצי, עם ההפסקות בין החלקים.</p>
            <button type="button" class="primary wide" id="start-exam"${missing.length ? ' disabled aria-describedby="exam-lock"' : ""}>אני מוכנה, מתחילים!</button>
            ${missing.length ? examLockHtml(missing, true) : ""}
            ${exams.length ? `<p class="fx-record">שיא <span class="mono">${Math.max(...exams.map((row) => row.percent))}%</span> · אחרון <span class="mono">${exams[exams.length - 1].percent}%</span> · ${exams.length === 1 ? "מבחן אחד" : `${exams.length} מבחנים`}</p>` : ""}
          </section>
          <ol class="fx-rules">
            ${EXAM_RULES.map((rule, index) => `
              <li><span class="stage-num">${index + 1}</span><div><strong>${rule.title}</strong><p>${rule.text}</p></div></li>
            `).join("")}
          </ol>
        </div>
      </div>

      <h2 class="fx-parts-title">מה מחכה לך</h2>
      <ol class="fx-parts">
        ${examTopics().map((section, index) => `
          <li>
            <span class="mono step-num">${String(index + 1).padStart(2, "0")}</span>
            <strong>${section.title}</strong>
            <span class="step-meta">${formatMinutesLabel(examPartSeconds(section.id))}</span>
          </li>
        `).join("")}
      </ol>
    </section>
  `;
  updateConnectionPill();
  document.getElementById("start-exam").addEventListener("click", () => startExam());
  document.getElementById("back-home").addEventListener("click", showHome);
}

function startExam(level = "hard") {
  if (lockedScreen(() => startExam(level))) return;
  if (topicsBeforeExam().length) {
    showExamIntro();
    return;
  }
  const examLevel = level === "easy" ? "easy" : "hard";
  state.level = examLevel;
  state.exam = {
    level: examLevel,
    index: 0,
    sectionIds: examTopics().map((section) => section.id),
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
  const total = exam.sectionIds.length;
  const doneUntil = currentDone ? exam.index + 1 : exam.index;
  return `
    <div class="exam-strip" role="img" aria-label="${doneUntil} מתוך ${total} חלקים מאחורייך">
      ${exam.sectionIds.map((id, index) => `<span class="${index < doneUntil ? "done" : index === exam.index ? "now" : ""}"></span>`).join("")}
    </div>
  `;
}

// What comes next, shown on the break screen between two parts.
function nextPartHtml() {
  const exam = state.exam;
  const next = SECTIONS.find((section) => section.id === exam.sectionIds[exam.index + 1]);
  if (!next) return "";
  const count = exam.demo ? DEMO_PER_SECTION : examQuestionCount(next);
  const time = exam.demo ? formatClock(demoSeconds(next.id)) : formatMinutesLabel(examPartSeconds(next.id));
  return `<p class="muted">הבא בתור: ${next.title} · ${count} שאלות · ${time}</p>`;
}

function renderExamManual() {
  setScreen("manual");
  setTimeTrack(false);
  focusBar({ count: "קריאת מסמך" });
  app.innerHTML = `
    <section class="q-screen">
      ${examStrip()}
      <p class="q-instruction">במבחן המלא קוראים את המסמך ומיד מתחילים את השעון, בלי דוגמאות. המסמך יישאר פתוח לעיון לאורך השאלות.</p>
      ${renderRulesManual()}
      <div class="q-footer">
        <span></span>
        <button type="button" class="primary" id="exam-manual-next">קדימה לחלק המתוזמן</button>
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
      <p class="muted">${isolateMath(sectionInstruction(section))}</p>
      <dl class="gate-meta">
        <div><dt>שאלות</dt><dd class="mono">${count}</dd></div>
        <div><dt>זמן</dt><dd class="mono">${formatClock(sectionSeconds(section))}</dd></div>
      </dl>
      <button type="button" class="primary wide" id="start-test">יאללה · מפעילים שעון</button>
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
  const previous = history.filter((row) => row.kind === "exam");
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
    ? { pose: "cheer", text: `שיא חדש במבחן המלא: ${percent}%! לגמרי מגיעה לך הפסקה עכשיו.` }
    : percent >= PASS_PERCENT
      ? { pose: "cheer", text: "מבחן שלם מתחילתו ועד סופו. זו בדיוק הסיבולת שצריך." }
      : { pose: "think", text: "מבחן מלא הוא סוג של מרתון. בסיכום תוכלי לראות בדיוק על מה שווה להתמקד השבוע." };

  app.innerHTML = `
    <section class="results-top">
      <div class="results-hero">
        <h1 class="done-title">זהו, סיימת!</h1>
        <p class="done-sub">מבחן מלא · <span class="mono">${totalCorrect}/${totalQuestions}</span> נכונות</p>
        ${tai(message.pose, message.text, { size: "s" })}
        <div class="actions">
          <button type="button" class="primary" id="progress-btn">גרפי התקדמות</button>
          <button type="button" class="ghost" id="back-home">לכל הקטגוריות</button>
        </div>
      </div>
      ${receiptHtml({
        title: "מבחן מלא",
        rows: exam.results.map((row) => [
          SECTIONS.find((section) => section.id === row.sectionId)?.title || row.sectionId,
          `${row.percent}%`,
        ]).concat([["זמן כולל", formatClock(totalSeconds)]]),
        total: `${percent}%`,
        stamp: percent >= PASS_PERCENT ? "עברת!" : null,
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
        <p class="r-foot">כיף שתרגלת · נתראה בסבב הבא</p>
        ${stamp ? `<span class="stamp">${stamp}</span>` : ""}
        ${note ? `<span class="hand-note">${note}</span>` : ""}
      </article>
    </div>
  `;
}

/* ---------- progress ---------- */

function showProgress() {
  if (lockedScreen(showProgress)) return;
  clearTimers();
  setScreen("progress");
  setTimeTrack(false);
  setProfileTop();
  const history = loadHistory();
  const practice = history.filter((row) => isPracticeRow(row));
  const exams = history.filter((row) => row.kind === "exam");

  if (!history.some((row) => isPracticeRow(row) || row.kind === "exam")) {
    app.innerHTML = `
      <section class="empty">
        <img class="empty-tai" src="assets/tai/sleep.svg" alt="" />
        <h1>מחכה לסבב הראשון…</h1>
        <p class="muted">ברגע שתסיימי סבב ראשון, הגרפים יופיעו כאן. עד אז טיי לוקחת רגע לנוח.</p>
        <button type="button" class="primary" id="go-start">בואי נתחיל</button>
      </section>
    `;
    document.getElementById("go-start").addEventListener("click", showHome);
    return;
  }

  const rows = SECTIONS.map((section) => {
    const best = sectionBest(section.id, practice);
    const latest = sectionLatest(section.id, practice);
    const attempts = sectionAttempts(section.id, practice);
    return `
      <button type="button" class="cat-row ${best ? "" : "empty-row"}" data-section="${section.id}">
        <img src="assets/icons/${section.id}.svg" alt="" />
        <span class="cat-row-info">
          <strong>${section.title}</strong>
          <span>${best ? `אחרון ${latest.percent}% · ${attempts} סבבים` : "עוד לא תורגל"}</span>
        </span>
        <span class="meter" aria-hidden="true"><i style="width:${best ? best.percent : 0}%"></i></span>
        <span class="mono cat-row-pct">${best ? `${best.percent}%` : "-"}</span>
      </button>
    `;
  }).join("");

  app.innerHTML = `
    <section class="page-head progress-head">
      <div>
        <h1>התקדמות</h1>
        <p class="muted"><span class="mono">${practice.length}</span> סבבי תרגול</p>
      </div>
    </section>

    <section class="chart-paper">
      <div class="row-head">
        <h2 class="h-sec">מגמה</h2>
        <span class="muted">${practice.length ? `${Math.min(practice.length, 14)} הסבבים האחרונים` : ""}</span>
      </div>
      ${practice.length ? renderLineChart(practice.slice(-14)) : `<p class="chart-empty">עדיין אין סבבים. כל סבב חדש יצטרף לכאן כנקודה.</p>`}
    </section>

    <section class="block">
      <div class="row-head"><h2 class="h-sec">לפי קטגוריה</h2><span class="muted">השיא בכל אחת</span></div>
      <div class="cat-rows">${rows}</div>
    </section>

    <section class="block">
      <div class="row-head"><h2 class="h-sec">מבחנים מלאים</h2></div>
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
      ` : `<p class="chart-empty">עדיין אין מבחן מלא בפרופיל הזה.</p>`}
    </section>

    <div class="actions end">
      <button type="button" class="link-btn" id="clear-history">מחיקת ההיסטוריה של הפרופיל</button>
    </div>
  `;

  app.querySelectorAll(".cat-row[data-section]").forEach((button) => {
    button.addEventListener("click", () => showSectionLevels(button.dataset.section));
  });
  document.getElementById("clear-history").addEventListener("click", async () => {
    const ok = await askConfirm({
      title: "למחוק את היסטוריית התרגול?",
      text: "כל הסבבים של הפרופיל הפעיל יימחקו, ואי אפשר לבטל את זה.",
      confirmLabel: "מחיקה",
      danger: true,
    });
    if (!ok) return;
    saveHistory([]);
    account.practiced = new Set();
    showProgress();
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
  if (!state.exam) account.practiced.add(score.sectionId);
  if (state.exam) {
    state.exam.results.push(score);
  }
  state.lastResult = { ...score, prevBest: previous ? previous.percent : null };
  state.savedAttempt = true;
}

function openSection(sectionId, levelId = state.level, { skipExamples = false } = {}) {
  if (lockedScreen(() => openSection(sectionId, levelId, { skipExamples }))) return;
  clearTimers();
  state.sectionId = sectionId;
  state.level = levelId || "easy";
  state.manualOpen = false;
  state.exam = null;
  state.skipExamples = skipExamples;
  state.examplesSeen = false;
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
  if (section?.knowledge) {
    renderStudyIntro();
    return;
  }
  startExamples(sectionId);
}

// Before leaving the study sheet Tai checks, with a smile, that it was really read.
function askIfReallyRead(onYes) {
  const opener = document.activeElement;
  const overlay = document.createElement("div");
  overlay.className = "tai-guide tai-check";
  overlay.innerHTML = `
    <div class="tai-guide-card" role="dialog" aria-modal="true" aria-labelledby="tai-check-title" aria-describedby="tai-check-text">
      ${tai("think", "רגע, רגע... קראת הכול? עליי לא עובדים!", { extra: "tai-pop" })}
      <div class="tai-guide-copy">
        <h2 id="tai-check-title">בטוחה שקראת את הדף?</h2>
        <p id="tai-check-text">הדף הזה כאן בשבילך. כדאי להשקיע בו עוד כמה דקות עכשיו, והשאלות אחר כך ירגישו הרבה יותר קלות.</p>
        <div class="tai-check-btns">
          <button type="button" class="primary" data-yes>כן, קראתי באמת</button>
          <button type="button" class="ghost" data-back>אחזור לקרוא עוד קצת</button>
        </div>
      </div>
    </div>
  `;
  app.append(overlay);
  const yes = overlay.querySelector("[data-yes]");
  const back = overlay.querySelector("[data-back]");
  const close = () => {
    overlay.remove();
    opener?.focus({ preventScroll: true });
  };
  back.addEventListener("click", close);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay && !yes.disabled) close();
  });
  overlay.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !yes.disabled) close();
    if (event.key === "Tab") {
      event.preventDefault();
      (document.activeElement === yes ? back : yes).focus();
    }
  });
  yes.addEventListener("click", () => {
    // A short cheer, and off to the examples.
    yes.disabled = true;
    back.disabled = true;
    overlay.classList.add("cheer");
    overlay.querySelector(".tai-img").src = "assets/tai/cheer.svg?v=33";
    overlay.querySelector(".tai-text").textContent = "איזה יופי! יוצאים לדוגמאות.";
    setTimeout(() => {
      if (overlay.isConnected) onYes();
    }, 1000);
  });
  yes.focus({ preventScroll: true });
}

function renderStudyIntro() {
  const section = currentSection();
  setScreen("manual");
  setTimeTrack(false);
  focusBar({ count: "שלב 1 · דף זיכרון" });
  app.innerHTML = `
    <section class="q-screen">
      ${stageTrailHtml("manual")}
      ${studySheetHtml(section.id)}
      <div class="q-footer">
        <button type="button" class="link-btn" id="back-home">חזרה לקטגוריות</button>
        <button type="button" class="primary" id="manual-continue">קראתי, לדוגמאות</button>
      </div>
    </section>
  `;
  document.getElementById("manual-continue").addEventListener("click", () => askIfReallyRead(() => startExamples(section.id)));
  document.getElementById("back-home").addEventListener("click", showHome);
}

function renderManualIntro() {
  const section = currentSection();
  setScreen("manual");
  setTimeTrack(false);
  focusBar({ count: "שלב 1 · קריאת מסמך" });
  app.innerHTML = `
    <section class="q-screen">
      ${stageTrailHtml("manual")}
      <p class="q-instruction">קראי את המסמך עד הסוף. ${state.skipExamples ? "אחר כך ממשיכים ישר לשאלות עם שעון." : `אחר כך ${practiceExampleCount(section)} דוגמאות רגועות בלי שעון, ורק אז השאלות.`} שווה לשרבט לעצמך על דף: את כמויות המים, הגבולות, סדר הבדיקות וארבעת מצבי המסך.</p>
      ${renderRulesManual()}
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

function renderRulesManual() {
  return `
    <article class="manual">
      <header class="manual-head">
        <h2>כללי ההשקיה של הגינה</h2>
        <p>המערכת משקה עציצים בהפעלות, חלקה אחרי חלקה. אין צורך בידע מוקדם — כל הכללים מופיעים כאן.</p>
      </header>

      <figure class="manual-figure">
        <img class="manual-illustration" src="assets/irrigation.svg" width="1080" height="340" alt="מערכת ההשקיה: שלושה מכלים, בקר השקיה, חלקת עציצים ומסך" />
        <figcaption>מבנה המערכת, משמאל לימין: שלושה מכלים (מים, מזון, תרסיס), בקר השקיה, חלקת עציצים ומסך.</figcaption>
      </figure>

      <section class="manual-block">
        <h3>1. מה יש בכל הפעלה</h3>
        <ul>
          <li><strong>צמח ומספר עציצים:</strong> בכל הפעלה יש סוג אחד של צמח.</li>
          <li><strong>מזג אוויר:</strong> יום רגיל או יום חם.</li>
          <li><strong>תוספות:</strong> מזון לצמחים, תרסיס נגד חרקים, שניהם, או בלי תוספות.</li>
          <li><strong>לחות האדמה:</strong> מספר מ־1 (יבשה לגמרי) עד 10 (רטובה לגמרי).</li>
        </ul>
      </section>

      <section class="manual-block">
        <h3>2. כמה מים לוקחת הפעלה</h3>
        <table class="manual-table">
          <thead><tr><th>סוג צמח</th><th>כמות בסיסית לעציץ</th></tr></thead>
          <tbody>
            <tr><td>תבלין</td><td>כוס אחת</td></tr>
            <tr><td>ירק</td><td>2 כוסות</td></tr>
            <tr><td>שיח</td><td>3 כוסות</td></tr>
          </tbody>
        </table>
        <ul>
          <li><strong>יום חם:</strong> כל עציץ מקבל עוד כוס אחת מעבר לכמות הבסיסית.</li>
          <li><strong>תוספות:</strong> כל תוספת שביקשו בהפעלה מוסיפה 5 כוסות ממכל המים (פעם אחת לכל ההפעלה — לא לכל עציץ).</li>
          <li><strong>סידור בחלקה:</strong> סידור העציצים בחלקה לא משנה את כמות המים. רק מספר העציצים קובע.</li>
        </ul>
        <p class="manual-example"><strong>דוגמה לחישוב:</strong> 10 עציצי ירק עם מזון ביום חם. כל עציץ מקבל 2 + 1 = 3 כוסות. עבור 10 עציצים זה 3 × 10 = 30 כוסות, ועוד 5 כוסות לערבוב המזון — סך הכול 35 כוסות בהפעלה.</p>
      </section>

      <section class="manual-block">
        <h3>3. המכלים</h3>
        <ul>
          <li><strong>מכל המים:</strong> מכל מלא מכיל 60 כוסות.</li>
          <li><strong>מכלי המזון והתרסיס:</strong> נמדדים במנות. כל תוספת בהפעלה לוקחת מנה אחת מהמכל שלה.</li>
          <li><strong>המשכיות בין הפעלות:</strong> המכלים לא מתמלאים לבד. מה שירד בהפעלה אחת — חסר בהפעלה הבאה (כאשר ההשקיה אכן מתבצעת).</li>
        </ul>
      </section>

      <section class="manual-block">
        <h3>4. סדר הבדיקות (חשוב!)</h3>
        <p>המערכת בודקת את התנאים בדיוק בסדר הבא — ועוצרת ברגע שנתקלת בתנאי עוצר:</p>
        <ol>
          <li><strong>אדמה:</strong> אם הלחות היא 7 ומעלה — המסך מציג „דילוג” ועוצרים כאן.</li>
          <li><strong>תוספות:</strong> אם ההפעלה ביקשה תוספת והמכל שלה ריק — המסך מציג „המתנה” ועוצרים.</li>
          <li><strong>מים:</strong> אם במכל המים יש פחות מים ממה שההפעלה לוקחת — המסך מציג „המתנה” ועוצרים.</li>
        </ol>
        <p>עברנו את שלוש הבדיקות? משקים.</p>
        <p class="manual-remark">הערה: מכל ריק של תוספת שלא ביקשו בהפעלה — לא מפריע להשקיה.</p>
      </section>

      <section class="manual-block">
        <h3>5. מה מציג המסך</h3>
        <table class="manual-table">
          <thead><tr><th>מצב במסך</th><th>משמעות</th></tr></thead>
          <tbody>
            <tr><td>הושלם</td><td>העציצים הושקו, ובמכל המים נשארו 10 כוסות או יותר.</td></tr>
            <tr><td>תזכורת</td><td>העציצים הושקו, אבל במכל המים נשארו פחות מ־10 כוסות — כדאי למלא.</td></tr>
            <tr><td>המתנה</td><td>חסרים מים או תוספת מבוקשת. לא משקים.</td></tr>
            <tr><td>דילוג</td><td>האדמה רטובה מספיק (לחות 7 ומעלה). לא משקים.</td></tr>
          </tbody>
        </table>
        <p>ב„המתנה” וב„דילוג” לא יורד כלום מהמכלים, וממשיכים להפעלה הבאה.</p>
      </section>

      <section class="manual-block">
        <h3>6. פתק מהחלקאי</h3>
        <p>בחלק מהשאלות מופיע פתק צהוב עם עדכון של אותו היום:</p>
        <ul>
          <li>הפתק תקף רק לשאלה שבה הוא מופיע. בשאלה הבאה חוזרים לכללים הרגילים.</li>
          <li>כשהפתק סותר את המסמך — הפתק קובע. כל שאר הכללים נשארים ללא שינוי.</li>
          <li>לא כל פתק משנה את התשובה — לפעמים הוא רק עדכון.</li>
        </ul>
      </section>

      <section class="manual-block tip">
        <h3>מה שווה לרשום על דף</h3>
        <p>תבלין 1, ירק 2, שיח 3 · יום חם: עוד כוס לעציץ · כל תוספת: 5 כוסות ומנה אחת · מכל מלא: 60 · סדר הבדיקות: אדמה (מ־7 דילוג), תוספות, מים · תזכורת: פחות מ־10 כוסות אחרי השקיה · פתק צהוב: לשאלה אחת בלבד.</p>
      </section>
    </article>
  `;
}

// The top of the question sheet: the instruction, and the way to open the rules document when there is one.
function questionHeadHtml(section) {
  const instruction = `<p class="q-instruction">${isolateMath(sectionInstruction(section))}</p>`;
  // The study sheet would give the answers away, so it opens only in the examples.
  const study = section.knowledge && state.mode === "examples";
  if (!section.hasManual && !study) return `<div class="q-head">${instruction}</div>`;
  return `
    <div class="q-head">
      ${instruction}
      <button type="button" class="ghost small" id="toggle-manual" aria-expanded="${state.manualOpen}">${manualToggleLabel(section)}</button>
    </div>
    <div class="manual-drawer" id="manual-drawer" ${state.manualOpen ? "" : "hidden"}>
      ${study ? studySheetHtml(section.id) : renderRulesManual()}
    </div>
  `;
}

function manualToggleLabel(section = currentSection()) {
  const name = section.knowledge ? "דף הזיכרון" : "המסמך";
  return state.manualOpen ? `הסתרת ${name}` : `פתיחת ${name}`;
}

function bindManualToggle() {
  const button = document.getElementById("toggle-manual");
  const drawer = document.getElementById("manual-drawer");
  if (!button || !drawer) return;
  button.addEventListener("click", () => {
    state.manualOpen = !state.manualOpen;
    drawer.hidden = !state.manualOpen;
    button.textContent = manualToggleLabel();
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
  state.examplesSeen = true;
  setScreen("examples");
  setTimeTrack(false);
  renderExample();
}

function renderExample() {
  const section = currentSection();
  const examples = exampleQuestions();
  const question = examples[state.exampleIndex];
  const last = state.exampleIndex === examples.length - 1;
  noteSeen(section.id, question);
  focusBar({ count: `דוגמה ${state.exampleIndex + 1} מתוך ${examples.length} · בלי שעון` });
  window.scrollTo(0, 0);

  app.innerHTML = `
    <section class="q-screen q-fit">
      <div class="q-meta">
        ${stageTrailHtml("examples")}
      </div>
      <div class="q-sheet">
        ${questionHeadHtml(section)}
        <div class="q-body">${renderBody(section.id, question)}</div>
        <div id="feedback" class="feedback" hidden></div>
        <div class="q-footer">
          <button type="button" class="link-btn" id="skip-examples">דילוג על הדוגמאות</button>
          <button type="button" class="primary" id="example-next" disabled>קודם סמני תשובה</button>
        </div>
      </div>
    </section>
  `;

  bindManualToggle();
  bindExampleChoices(question, last);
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

function bindExampleChoices(question, last) {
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
        ? `<strong>בול!</strong> ${explain}`
        : `<strong>כמעט.</strong> התשובה הנכונה היא ${displayAnswer(question)}. ${explain}`;

      // The explanation takes room on a low screen: keep the marked answers in view.
      const body = app.querySelector(".q-body");
      if (body) body.scrollTop = body.scrollHeight;

      const next = document.getElementById("example-next");
      next.disabled = false;
      next.textContent = last ? "לשאלות ←" : "לדוגמה הבאה ←";
      if (question.steps) offerCodeRun(question, next);
      next.focus({ preventScroll: true });
    });
  });
}

// After a code example is answered, it can run line by line: the active line is marked and the output grows.
function offerCodeRun(question, next) {
  const feedback = document.getElementById("feedback");
  const start = document.createElement("button");
  start.type = "button";
  start.className = "ghost small pc-run-btn";
  start.textContent = "להריץ צעד אחר צעד";
  feedback.append(start);
  start.addEventListener("click", () => {
    const stage = document.getElementById("pc-stage");
    const total = question.steps.length;
    // The answer is known by now, so the choices make room for the run.
    stage.closest(".q-body").classList.add("pc-running");
    let index = 0;
    const show = () => {
      stage.innerHTML = codeStepHtml(question, index);
      feedback.className = "feedback";
      feedback.innerHTML = `
        <strong>צעד ${index + 1} מתוך ${total}.</strong> ${pcText(question.steps[index][2])}
        <span class="pc-step-btns">
          <button type="button" class="ghost small" data-step="-1" ${index === 0 ? "disabled" : ""}>צעד אחורה</button>
          <button type="button" class="ghost small" data-step="1" ${index === total - 1 ? "disabled" : ""}>לצעד הבא</button>
        </span>
      `;
      feedback.querySelectorAll("[data-step]").forEach((button) => {
        button.addEventListener("click", () => {
          const delta = Number(button.dataset.step);
          index += delta;
          show();
          const same = feedback.querySelector(`[data-step="${delta}"]`);
          (same.disabled ? next : same).focus({ preventScroll: true });
        });
      });
      stage.querySelector(".hit")?.scrollIntoView({ block: "nearest" });
    };
    show();
    feedback.querySelector('[data-step="1"]').focus({ preventScroll: true });
  });
}

/* ---------- gate + test ---------- */

function renderGate() {
  const section = currentSection();
  const count = testQuestions().length;
  const seconds = sectionSeconds(section);
  const afterExamples = state.examplesSeen && !state.skipExamples;
  const title = state.skipExamples ? "ישר לשאלות" : afterExamples ? "הדוגמאות הסתיימו" : "עוד סיבוב";
  const lead = state.skipExamples
    ? `דילגת על הדוגמאות, אז קופצים ישר לעניין: ${count} שאלות עם שעון שנכנסות לציון.`
    : afterExamples
      ? `עכשיו מתחילים באמת: ${count} שאלות עם שעון. התשובות כאן נכנסות לציון.`
      : `עוד סבב של ${count} שאלות עם שעון.`;
  setScreen("gate");
  setTimeTrack(false);
  focusBar();
  app.innerHTML = `
    <section class="sheet gate-card">
      ${stageTrailHtml("questions")}
      <p class="kicker">${section.title}</p>
      <h1>${title}</h1>
      <p class="muted">${lead} השעון יתחיל לרוץ ברגע שתלחצי.</p>
      <dl class="gate-meta">
        <div><dt>שאלות</dt><dd class="mono">${count}</dd></div>
        <div><dt>זמן</dt><dd class="mono">${formatClock(seconds)}</dd></div>
      </dl>
      <ul class="gate-tips">
        <li>סמני תשובה בכל שאלה. אפשר לחזור ולשנות דרך הנקודות למעלה, עד ההגשה.</li>
        <li class="desk-only">מקשים <kbd>1</kbd>-<kbd>4</kbd> בחרי תשובה, והחיצים יעבירו אותך בין השאלות.</li>
        ${section.hasManual ? "<li>המסמך יישאר זמין לך בכל רגע דרך הכפתור „פתיחת המסמך”.</li>" : ""}
      </ul>
      <button type="button" class="primary wide" id="start-test">מתחילים · השעון רץ</button>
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
  if (!state.exam?.demo) noteSeen(section.id, question);
  const unanswered = state.answers.filter((answer) => answer === null).length;
  focusBar({ count: `שאלה <span class="mono">${state.testIndex + 1}</span> מתוך <span class="mono">${questions.length}</span>`, timer: true });
  updateTimerDisplay();
  window.scrollTo(0, 0);

  app.innerHTML = `
    <section class="q-screen q-fit">
      <div class="q-meta">
        ${stageTrailHtml("questions")}
        ${dotsHtml()}
        ${state.exam ? "" : `<p class="stage-note">עכשיו עם שעון. סמני תשובה, תמיד אפשר לחזור ולתקן עד ההגשה.</p>`}
      </div>
      <div class="q-sheet">
        ${questionHeadHtml(section)}
        <div class="q-body">${renderBody(section.id, question, selected)}</div>
        <div class="q-footer">
          <div class="q-nav">
            <button type="button" class="ghost" id="prev-btn" ${state.testIndex === 0 ? "disabled" : ""}>→ הקודמת</button>
            ${isLast ? "" : `<button type="button" class="ghost" id="next-btn">הבאה ←</button>`}
            <button type="button" class="primary" id="submit-btn" ${unanswered ? "disabled" : ""}>${unanswered ? `הגשה · נשארו ${unanswered}` : "הגשה"}</button>
          </div>
          ${unanswered === 0 ? "" : `<button type="button" class="link-btn" id="finish-btn">סיום מוקדם</button>`}
        </div>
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
  document.getElementById("submit-btn")?.addEventListener("click", () => {
    if (state.answers.some((answer) => answer === null)) return;
    finishTest();
  });
  document.getElementById("finish-btn")?.addEventListener("click", async () => {
    const left = state.answers.filter((answer) => answer === null).length;
    if (left) {
      const paused = pauseTimer();
      const ok = await askConfirm({
        title: "לסיים בכל זאת?",
        text: `נשארו ${left} שאלות בלי תשובה.`,
        confirmLabel: "סיום",
      });
      if (!ok) {
        if (paused) startTimer();
        return;
      }
    }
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
        <h1>${last ? "זהו, החלק האחרון מאחורייך!" : "סיימת את החלק הזה."}</h1>
        <dl class="gate-meta three">
          <div><dt>נכונות</dt><dd class="mono">${score.correct}/${score.total}</dd></div>
          <div><dt>ציון</dt><dd class="mono">${score.percent}%</dd></div>
          <div><dt>זמן</dt><dd class="mono">${formatClock(score.seconds)}</dd></div>
        </dl>
        ${last
          ? `<p class="muted">הסיכום המלא מחכה לך.</p>`
          : `<div class="break-note"><strong>השעון עומד עכשיו</strong><p>קחי לגימת מים, כמה נשימות, ואפשר גם לקום להתמתח רגע.</p></div>${nextPartHtml()}`}
        <button type="button" class="primary wide" id="exam-next">${last ? "לסיכום המלא" : "לחלק הבא ←"}</button>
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
    ? `<div class="qdetail muted-detail">הכול בול! אין אפילו טעות אחת לתקן הפעם.</div>`
    : questionDetail(section, questions[selectedIndex], state.answers[selectedIndex], statuses[selectedIndex], selectedIndex);

  app.innerHTML = `
    <section class="results-top">
      <div class="results-hero">
        <h1 class="done-title">עשית את זה!</h1>
        <p class="done-sub"><span class="mono">${correct}</span> מתוך <span class="mono">${questions.length}</span> נכונות · ${section.title}</p>
        ${tai(message.pose, message.text, { size: "s" })}
        <div class="actions">
          <button type="button" class="primary" id="retry-btn">עוד סיבוב</button>
          <button type="button" class="ghost" id="progress-btn">גרפי התקדמות</button>
          <button type="button" class="link-btn" id="back-home">לכל הקטגוריות</button>
        </div>
      </div>
      ${receiptHtml({
        title: section.title,
        rows: [
          ["נכונות", `${correct}/${questions.length}`],
          ["שגויות", wrong],
          ["דילוגים", skipped],
          ["זמן", formatClock(result.seconds)],
          ["שיא קודם", result.prevBest === null ? "-" : `${result.prevBest}%`],
        ],
        total: `${percent}%`,
        stamp: percent >= PASS_PERCENT ? "עברת!" : null,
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
    state.examplesSeen = false;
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
          <dd>${!hasAnswer ? '<span class="muted">-</span>' : status === "ok" ? `<span class="circled">${mine}</span>` : `<s class="struck">${mine}</s>`}</dd>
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
  if (sectionId === "instructions") return instructionFigure(question);
  if (sectionId === "analogies") return analogyFigure(question);
  if (sectionId === "pairs" || sectionId === "speed-numbers") {
    return pairFigure(question, "small");
  }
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
  if (sectionId === "solids") {
    return `
      <div class="review-figure cube-review">
        <img class="solid-net" src="${question.net}" alt="פריסת הצורה">
        <div class="mini-options">${question.choices.map((src, index) => `
          <span class="mini-option ${index === question.answer ? "correct" : ""}"><img class="solid-view" src="${src}" alt=""><b>${CHOICE_LETTERS[index]}</b></span>
        `).join("")}</div>
      </div>
    `;
  }
  if (sectionId === "matrix") return `<div class="review-figure">${renderMatrixGrid(question)}</div>`;
  if (sectionId === "grid") return `<div class="review-figure">${renderNumberGrid(question, true)}</div>`;
  if (sectionId === "nabiya") return `<div class="review-figure station-review">${stationFigure(question)}</div>`;
  if (isKnowledge(sectionId)) return `<div class="review-figure pc-review">${pcFigure(question)}<p class="prompt">${pcText(question.prompt)}</p></div>`;
  if (sectionId === "ratios") return `<p>${isolateMath(question.prompt)}</p>`;
  return `
    <div class="review-figure">${renderDiagram(question.diagram)}</div>
    <div class="question-flow">${renderPrompt(question.prompt)}</div>
  `;
}

function formatChoice(sectionId, question, selected) {
  const index = Number(selected);
  if (sectionId === "shapes") return `<span class="inline-shape">${shapeSvg(question.choices[index])}</span> ${CHOICE_LETTERS[index]}`;
  if (sectionId === "cubes") return `<span class="inline-shape">${renderCubeView(question, question.choices[index])}</span> ${CHOICE_LETTERS[index]}`;
  if (sectionId === "solids") return `<span class="inline-shape"><img class="solid-view" src="${question.choices[index]}" alt=""></span> ${CHOICE_LETTERS[index]}`;
  if (sectionId === "matrix") return `<span class="inline-shape">${renderMatrixCell(question.choices[index])}</span> ${CHOICE_LETTERS[index]}`;
  if (sectionId === "diagram") return diagramChoiceHtml(selected);
  if (isKnowledge(sectionId)) return pcAnswerHtml(selected);
  return `<bdi>${escapeXml(selected)}</bdi>`;
}

function explainText(sectionId, question) {
  if (sectionId === "boxes") return boxesExplain(question);
  if (isKnowledge(sectionId)) return pcText(question.explain || "");
  return isolateMath(question.explain || "");
}

function pairFigure(question, extra = "") {
  return `<div class="pair${extra ? ` ${extra}` : ""}">
    <span class="pair-box">${escapeXml(question.left)}</span>
    <span class="pair-box">${escapeXml(question.right)}</span>
  </div>`;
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
    <div class="omr-list omr-shapes ${extra}" style="--n:${pictures.length}" data-n="${pictures.length}">
      ${pictures.map((picture, index) => `
        <button type="button" class="omr ${String(selected) === String(index) ? "selected" : ""}" data-choice="${index}" aria-label="אפשרות ${CHOICE_LETTERS[index]}">
          <span class="bubble">${CHOICE_LETTERS[index]}</span>
          <span class="omr-val">${picture}</span>
        </button>
      `).join("")}
    </div>
  `;
}

function analogyFigure(question) {
  return `
    <div class="analogy-stem" dir="rtl">
      <bdi>${escapeXml(question.left)}</bdi>
      <span aria-hidden="true">:</span>
      <bdi>${escapeXml(question.right)}</bdi>
    </div>
  `;
}

function instructionFigure(question) {
  const rows = ["א", "ב", "ג", "ד", "ה"];
  const [first, otherwise] = question.prompt.split(/ (?=אחרת,)/);
  return `
    <div class="inst-words" dir="rtl">
      ${question.words.map((word) => `<span class="chip">${escapeXml(word)}</span>`).join("")}
    </div>
    <div class="inst-steps">
      <p>${escapeXml(first)}</p>
      ${otherwise ? `<p>${escapeXml(otherwise)}</p>` : ""}
    </div>
    <div class="cmp-wrap">
      <table class="cmp inst-grid" dir="rtl">
        <thead>
          <tr>
            <th scope="col"><span class="sr">שורה</span></th>
            ${(question.grid[0] || []).map((_, index) => `<th scope="col">${index + 1}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${question.grid.map((cols, index) => `
            <tr>
              <th scope="row">${rows[index]}</th>
              ${cols.map((cell) => `<td>${cell ? escapeXml(cell) : ""}</td>`).join("")}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

// The question on top and all the answers under it.
function stackQuestion(figure, answers) {
  return `<div class="q-stack"><div class="q-figure">${figure}</div><div class="q-answers">${answers}</div></div>`;
}

function renderBody(sectionId, question, selected = null) {
  if (sectionId === "instructions") {
    return stackQuestion(instructionFigure(question), choiceList(question.choices, selected, "omr-line omr-rows", (row) => `שורה ${row}`));
  }

  if (sectionId === "analogies") {
    return stackQuestion(
      `${analogyFigure(question)}<p class="prompt">איזה זוג שומר על אותו יחס?</p>`,
      choiceList(question.choices, selected, "omr-line omr-words"),
    );
  }

  if (sectionId === "syntax") {
    return stackQuestion(
      `<div class="chips">${question.list.map((word, index) => `<span class="chip"><small>${index + 1}</small>${word}</span>`).join("")}</div>
      <p class="prompt">${isolateMath(question.prompt)}</p>`,
      choiceList(question.choices, selected, "omr-line"),
    );
  }

  if (sectionId === "pairs" || sectionId === "speed-numbers") {
    return stackQuestion(
      pairFigure(question),
      choiceList(["זהה", "שונה"], selected, "omr-line omr-two"),
    );
  }

  if (sectionId === "numbers") {
    return stackQuestion(
      seriesHtml(question.seq.map((num) => `<span class="seq-item">${num}</span>`)),
      choiceList(question.choices, selected, "omr-line"),
    );
  }

  if (sectionId === "shapes") {
    return stackQuestion(
      seriesHtml(question.sequence.map((shape) => `<span class="shape-frame">${shapeSvg(shape)}</span>`), "shapes"),
      pictureChoices(question.choices.map(shapeSvg), selected, "omr-line"),
    );
  }

  if (sectionId === "boxes") {
    return stackQuestion(
      `<div class="boxes-figure" id="boxes-figure">${renderCubes(question)}</div>
      <p class="prompt">בכמה תיבות התיבה האדומה נוגעת בפאה שלמה? <span class="prompt-note">צלע או פינה לא נחשבות</span></p>`,
      choiceList(["0", "1", "2", "3", "4", "5"], selected, "omr-line"),
    );
  }

  if (sectionId === "cubes") {
    return stackQuestion(
      `<div class="figure-card">${renderCubeNet(question)}</div>
      <p class="prompt">איזו קובייה מתקבלת אם מקפלים את הפריסה הזו?</p>`,
      pictureChoices(question.choices.map((view) => renderCubeView(question, view)), selected, "omr-line omr-cubes"),
    );
  }

  if (sectionId === "solids") {
    return stackQuestion(
      `<div class="figure-card"><img class="solid-net" src="${question.net}" alt="פריסת הצורה"></div>
      <p class="prompt">איזו מהצורות מתקבלת אם מקפלים את הפריסה הזו?</p>`,
      pictureChoices(question.choices.map((src) => `<img class="solid-view" src="${src}" alt="">`), selected, "omr-line omr-cubes omr-solids"),
    );
  }

  if (sectionId === "matrix") {
    return stackQuestion(
      `<div class="figure-card">${renderMatrixGrid(question)}</div>
      <p class="prompt">איזו משבצת חסרה כדי להשלים את הלוח?</p>`,
      pictureChoices(question.choices.map((cell) => renderMatrixCell(cell)), selected, "omr-line omr-matrix"),
    );
  }

  if (sectionId === "grid") {
    return stackQuestion(
      `<div class="figure-card">${renderNumberGrid(question)}</div>
      <p class="prompt">איזה מספר מסתתר ולא מופיע בלוח?</p>`,
      choiceList(question.choices, selected, "omr-line"),
    );
  }

  if (sectionId === "ratios") {
    return stackQuestion(
      `<p class="prompt">${isolateMath(question.prompt)}</p>`,
      choiceList(question.choices, selected, "omr-line"),
    );
  }

  if (sectionId === "nabiya") {
    const short = question.choices.every((choice) => String(choice).length <= 12);
    return stackQuestion(stationFigure(question), choiceList(question.choices, selected, short ? "omr-line omr-station" : "omr-text"));
  }

  if (isKnowledge(sectionId)) {
    const wide = question.choices.some((choice) => !isOutput(choice) && choice.length > 16);
    const long = question.choices.some((choice) => isOutput(choice) && choice.length > 18 && !choice.includes("\n"));
    return stackQuestion(
      `${pcFigure(question)}<p class="prompt">${pcText(question.prompt)}</p>`,
      choiceList(question.choices, selected, wide || long ? "omr-text" : "omr-line", pcChoiceHtml),
    );
  }

  return stackQuestion(
    `<div class="diagram-wrap">
      <p class="flow-label">תרשים</p>
      ${renderDiagram(question.diagram)}
    </div>
    <div class="question-flow-card">
      <p class="flow-label">שאלה</p>
      <div class="question-flow">${renderPrompt(question.prompt)}</div>
    </div>`,
    choiceList(question.choices, selected, "omr-line omr-flow", diagramChoiceHtml),
  );
}

// The irrigation station as it stands now: the round that arrived, the soil and the three tanks.
function stationHtml({ plant, pots, hot = false, extras = [], soil, water, fert = 0, shield = 0 }) {
  const portions = (count) => (count === 0 ? "ריק" : count === 1 ? "מנה אחת" : `${count} מנות`);
  const tanks = [
    ["מים", "water", water / STATION_TANK, cupsText(water)],
    ["מזון", "fert", fert / 3, portions(fert)],
    ["תרסיס", "shield", shield / 3, portions(shield)],
  ];
  return `
    <div class="station">
      <dl class="st-round">
        <div><dt>צמח</dt><dd>${plant}</dd></div>
        <div class="${pots === null ? "open" : ""}"><dt>עציצים</dt><dd>${pots ?? "?"}</dd></div>
        <div><dt>תוספות</dt><dd>${extrasText(extras)}</dd></div>
        <div><dt>מזג אוויר</dt><dd class="${hot ? "hot" : ""}">${hot ? "יום חם" : "יום רגיל"}</dd></div>
      </dl>
      <div class="st-side">
        <ul class="st-tanks">
          ${tanks.map(([name, id, full, label]) => `<li class="${id}"><span class="st-tank" aria-hidden="true"><i style="height:${Math.round(Math.min(1, full) * 100)}%"></i></span><span>${name}<b>${label}</b></span></li>`).join("")}
        </ul>
        <div class="st-soil">
          <span>לחות האדמה: <b>${soil}</b> מתוך 10</span>
          <span class="st-scale" aria-hidden="true">${Array.from({ length: 10 }, (_, index) => `<i class="${index < soil ? "on" : ""}"></i>`).join("")}</span>
        </div>
      </div>
    </div>
  `;
}

function stationFigure(question) {
  return `
    ${question.note ? `<div class="station-note" role="note"><p class="st-note-title">פתק מהחלקאי <small>רק בשאלה הזו</small></p><p>${isolateMath(question.note)}</p></div>` : ""}
    ${question.station ? stationHtml(question.station) : ""}
    <p class="prompt">${isolateMath(question.prompt)}</p>
  `;
}

// Answer sheet rows (OMR): a lettered bubble and the value.
function choiceList(choices, selected = null, variant = "", render = (choice) => `<bdi>${choice}</bdi>`) {
  return `
    <div class="omr-list ${variant}" style="--n:${choices.length}" data-n="${choices.length}">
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
  if (["shapes", "cubes", "matrix", "solids"].includes(sectionId)) return formatChoice(sectionId, question, question.answer);
  if (sectionId === "boxes") return String(faceTouches(question.cubes, question.target));
  if (sectionId === "diagram") return diagramChoiceHtml(question.answer);
  if (isKnowledge(sectionId)) return pcAnswerHtml(question.answer);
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
  if (!hits.length) return "אף תיבה לא נוגעת כאן בפאה שלמה (צלע או פינה לא נספרות).";
  if (hits.length === 1) return `רק פאה שלמה אחת נוגעת (${hits[0].label}). צלע או פינה לא נספרות.`;
  return `${hits.length} תיבות נוגעות בפאה שלמה: ${hits.map((hit) => hit.label).join(", ")}. צלע או פינה לא נספרות.`;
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

function shapeElement(kind, size, fill, sides = 0, width = 2.2) {
  const stroke = `stroke="#1c1b19" stroke-width="${width}" stroke-linejoin="round"`;
  if (kind === "circle") return `<circle cx="32" cy="32" r="${size / 2.4}" fill="${fill}" ${stroke}/>`;
  if (kind === "square") {
    const side = size * 0.7;
    return `<rect x="${32 - side / 2}" y="${32 - side / 2}" width="${side}" height="${side}" fill="${fill}" ${stroke}/>`;
  }
  if (kind === "triangle") {
    return `<polygon points="32,${32 - size / 2.4} ${32 + size / 2.3},${32 + size / 2.6} ${32 - size / 2.3},${32 + size / 2.6}" fill="${fill}" ${stroke}/>`;
  }
  if (kind === "pentagon") return `<polygon points="${regularPolygon(5, size / 2.5)}" fill="${fill}" ${stroke}/>`;
  if (kind === "hexagon") return `<polygon points="${regularPolygon(6, size / 2.5)}" fill="${fill}" ${stroke}/>`;
  if (kind === "polygon") return `<polygon points="${regularPolygon(sides, size / 2.4)}" fill="${fill}" ${stroke}/>`;
  if (kind === "star") return `<polygon points="${starPoints(5, size / 2.2, size / 5)}" fill="${fill}" ${stroke}/>`;
  if (kind === "cross") {
    const a = size * 0.4;
    const b = size * 0.14;
    const pts = [[-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b], [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b]];
    return `<polygon points="${pts.map(([x, y]) => `${32 + x},${32 + y}`).join(" ")}" fill="${fill}" ${stroke}/>`;
  }
  if (kind === "arrow") return `<polygon points="12,26 36,26 36,18 52,32 36,46 36,38 12,38" fill="${fill}" ${stroke}/>`;
  return "";
}

// Sectors are numbered clockwise from the top.
function wheelElement(size, sectors, shade, fill, shade2 = []) {
  const r = size / 2.4;
  const at = (i) => {
    const angle = (-90 + (i * 360) / sectors) * (Math.PI / 180);
    return `${32 + r * Math.cos(angle)},${32 + r * Math.sin(angle)}`;
  };
  const sector = (i, color) => `<path d="M32,32 L${at(i)} A${r},${r} 0 0 1 ${at(i + 1)} Z" fill="${color}"/>`;
  const filled = shade.map((i) => sector(i, fill)).join("") + shade2.map((i) => sector(i, "#e0573a")).join("");
  const spokes = Array.from({ length: sectors }, (_, i) => `<line x1="32" y1="32" x2="${at(i).split(",")[0]}" y2="${at(i).split(",")[1]}" stroke="#1c1b19" stroke-width="1.6"/>`).join("");
  return `<circle cx="32" cy="32" r="${r}" fill="#ffffff"/>${filled}${spokes}<circle cx="32" cy="32" r="${r}" fill="none" stroke="#1c1b19" stroke-width="2.2"/>`;
}

const GROUP_LAYOUT = {
  1: [[32, 32]],
  2: [[21, 32], [43, 32]],
  3: [[32, 20], [21, 42], [43, 42]],
  4: [[21, 21], [43, 21], [21, 43], [43, 43]],
  5: [[19, 19], [45, 19], [32, 32], [19, 45], [45, 45]],
  6: [[18, 23], [32, 23], [46, 23], [18, 41], [32, 41], [46, 41]],
  7: [[18, 18], [32, 18], [46, 18], [18, 32], [32, 32], [46, 32], [32, 46]],
  8: [[18, 18], [32, 18], [46, 18], [18, 32], [46, 32], [18, 46], [32, 46], [46, 46]],
  9: [[18, 18], [32, 18], [46, 18], [18, 32], [32, 32], [46, 32], [18, 46], [32, 46], [46, 46]],
};

// One piece of a "scene": a small drawing made of several shapes, each with its own place, size and angle.
function sceneItem(item) {
  const { kind, x = 32, y = 32, size = 46, fill = "#1c1b19", rotate = 0, mirror = false, w = 0, h = 0 } = item;
  const stroke = 'stroke="#1c1b19" stroke-width="2" stroke-linejoin="round"';
  const free = {
    line: () => `<line x1="0" y1="0" x2="0" y2="${-h}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`,
    rect: () => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${fill}" ${stroke}/>`,
    ellipse: () => `<ellipse rx="${w / 2}" ry="${h / 2}" fill="${fill}" ${stroke}/>`,
    peak: () => `<polygon points="0,${-h / 2} ${w / 2},${h / 2} ${-w / 2},${h / 2}" fill="${fill}" ${stroke}/>`,
    rhombus: () => `<polygon points="0,${-h / 2} ${w / 2},0 0,${h / 2} ${-w / 2},0" fill="${fill}" ${stroke}/>`,
    hook: () => `<polygon points="-11,-20 15,-20 15,-9 0,-9 0,20 -11,20" fill="${fill}" ${stroke}/>`,
  };
  const drawn = free[kind] ? free[kind]()
    : kind === "arrow" ? `<g transform="scale(${size / 46}) translate(-32 -32)">${shapeElement(kind, 46, fill)}</g>`
      : `<g transform="translate(-32 -32)">${shapeElement(kind, size, fill, item.sides, 2)}</g>`;
  return `<g transform="translate(${x} ${y}) rotate(${rotate})${mirror ? " scale(-1 1)" : ""}">${drawn}</g>`;
}

function shapeSvg(shape) {
  if (shape.kind === "scene") return `<svg width="64" height="64" viewBox="0 0 64 64">${shape.items.map(sceneItem).join("")}</svg>`;
  const size = shape.size || 46;
  const fill = shape.fill || "#1c1b19";
  const rotate = shape.rotate || 0;
  const dots = shape.inner ? 0 : shape.dots || 0;
  let inner = "";

  if (shape.kind === "group") {
    const unit = shape.count > 6 ? 13 : 16;
    inner = (GROUP_LAYOUT[shape.count] || []).map(([x, y]) =>
      `<g transform="translate(${x - 32} ${y - 32})">${shapeElement(shape.unit, unit, fill, shape.sides, 1.6)}</g>`).join("");
  } else if (shape.kind === "wheel") {
    inner = wheelElement(size, shape.sectors || 4, shape.shade || [], fill, shape.shade2);
  } else {
    inner = shapeElement(shape.kind, size, fill, shape.sides);
  }
  if (shape.inner) inner += shapeElement(shape.inner.kind, size * 0.46, shape.inner.fill || "#ffffff", shape.inner.sides, 1.8);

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

  let orbit = "";
  if (Number.isInteger(shape.orbit)) {
    const angle = (-90 + shape.orbit * 45) * (Math.PI / 180);
    orbit = `<circle cx="${32 + 27.5 * Math.cos(angle)}" cy="${32 + 27.5 * Math.sin(angle)}" r="3.6" fill="#e0573a" stroke="#1c1b19" stroke-width="1"/>`;
  }

  return `<svg width="64" height="64" viewBox="0 0 64 64"><g transform="rotate(${rotate} 32 32)">${inner}${dotsSvg}</g>${orbit}</svg>`;
}

function starPoints(points, outer, inner) {
  const out = [];
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (-Math.PI / 2) + (i * Math.PI) / points;
    out.push(`${32 + r * Math.cos(angle)},${32 + r * Math.sin(angle)}`);
  }
  return out.join(" ");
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
  // Until the server answers, nobody is signed in on this page.
  clearActiveProfile();
  setTimeout(() => {
    if (account.ready) return;
    account.ready = true;
    account.failed = true;
    if (state.mode === "welcome") showEntry();
  }, AUTH_TIMEOUT_MS);
}

// Counts this visit on the server, once per tab, with where it came from (server/visits.js). Nothing about the
// visitor is sent: only the site she came from, a ?utm_source=… tag, and whether this browser came before.
(function countVisit() {
  try {
    if (sessionStorage.getItem("testtay:visit")) return;
    sessionStorage.setItem("testtay:visit", "1");
    const first = !localStorage.getItem("testtay:visited");
    localStorage.setItem("testtay:visited", "1");
    let from = "";
    try { from = document.referrer ? new URL(document.referrer).hostname : ""; } catch { /* no referrer */ }
    const utm = new URLSearchParams(window.location.search).get("utm_source") || "";
    fetch("/api/visit", {
      method: "POST",
      keepalive: true,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from, utm: utm.slice(0, 60), first }),
    }).catch(() => {});
  } catch { /* storage blocked: not counted */ }
})();
showEntry();
