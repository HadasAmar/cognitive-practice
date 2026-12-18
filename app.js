const app = document.getElementById("app");
const homeBtn = document.getElementById("home-btn");
const topSide = document.getElementById("top-side");

const DEFAULT_TEST_SECONDS = 120;
const AUTO_NEXT_MS = 350;

const state = {
  sectionId: null,
  mode: "home",
  level: "easy",
  exampleIndex: 0,
  testIndex: 0,
  answers: [],
  timerId: null,
  remaining: DEFAULT_TEST_SECONDS,
  autoNextId: null,
  manualOpen: false,
  savedAttempt: false,
  session: { examples: [], test: [] },
  exam: null,
  progressLevel: "easy",
};

function sectionSeconds(section = currentSection()) {
  if (state.exam && section) {
    return EXAM_SECONDS[section.id] || DEFAULT_TEST_SECONDS;
  }
  if (section?.hasManual) {
    const base = section.seconds || 480;
    if (state.level === "easy") return Math.round(base * 0.85);
    if (state.level === "hard") return Math.round(base * 1.1);
    return base;
  }
  const base = section?.seconds || DEFAULT_TEST_SECONDS;
  if (state.level === "easy") return Math.round(base * 1.15);
  if (state.level === "hard") return Math.round(base * 0.85);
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

homeBtn.addEventListener("click", () => {
  if (!getActiveProfile()) {
    showProfiles();
    return;
  }
  if (state.exam) {
    if (!window.confirm("לצאת מהמבחן המלא? ההתקדמות הנוכחית תישמר רק לחלקים שכבר הסתיימו.")) {
      return;
    }
    state.exam = null;
  }
  showHome();
});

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

function setTopSide(html) {
  topSide.innerHTML = html || "";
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

function formatShortDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("he-IL", { day: "numeric", month: "short" });
}

const SECTION_TONES = ["#0f7b5f", "#1f5f99", "#c2571a", "#6d4bc2", "#c03d74", "#1d7f99", "#b7791f", "#2c7a7b", "#4c51bf", "#9b2c2c"];
const LEVEL_TAGLINES = { easy: "בסיסית · זמן נדיב יותר", hard: "מאתגרת · מסיחים קרובים" };

function profilePill(profile) {
  return `<span class="profile-pill"><i>${profile.name.trim().charAt(0)}</i>${profile.name}</span>`;
}

function homeStats(history) {
  const practice = history.filter(isPracticeRow);
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const week = practice.filter((row) => new Date(row.at).getTime() >= weekAgo).length;
  const average = practice.length
    ? Math.round(practice.reduce((sum, row) => sum + row.percent, 0) / practice.length)
    : null;
  const days = new Set(history.map((row) => new Date(row.at).toDateString()));
  let streak = 0;
  const day = new Date();
  if (!days.has(day.toDateString())) day.setDate(day.getDate() - 1);
  while (days.has(day.toDateString())) {
    streak += 1;
    day.setDate(day.getDate() - 1);
  }
  const exams = history.filter((row) => row.kind === "exam");
  return { week, average, streak, lastExam: exams.length ? exams[exams.length - 1].percent : null };
}

function stepperHtml(active) {
  const steps = ["דוגמה 1", "דוגמה 2", `חלק אמיתי · ${formatClock(sectionSeconds())}`];
  return `
    <ol class="stepper">
      ${steps.map((label, i) => `
        <li class="${i === active ? "active" : i < active ? "done" : ""}"><b>${i + 1}</b>${label}</li>
      `).join("")}
    </ol>`;
}

function formatClock(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function showProfiles() {
  clearTimers();
  state.mode = "profiles";
  state.exam = null;
  setTimeTrack(false);
  setTopSide('<span class="badge">פרופיל</span>');
  const profiles = listProfiles();
  app.innerHTML = `
    <section class="panel">
      <p class="kicker">סביבה אישית</p>
      <h2>מי מתרגל/ת עכשיו?</h2>
      <p class="lead">כל פרופיל שומר היסטוריה וגרפים משלו במכשיר הזה.</p>
      <div class="profile-list">
        ${profiles.length ? profiles.map((profile) => `
          <button type="button" class="profile-card" data-profile="${profile.id}">
            <strong>${profile.name}</strong>
            <span>המשך תרגול</span>
          </button>
        `).join("") : `<div class="chart-empty">עדיין אין פרופילים. צרו את הראשון.</div>`}
      </div>
      <form class="profile-form" id="profile-form">
        <label for="profile-name">שם או כינוי חדש</label>
        <div class="profile-form-row">
          <input id="profile-name" name="name" maxlength="24" placeholder="לדוגמה: נועה" required />
          <button type="submit" class="primary">יצירת פרופיל</button>
        </div>
      </form>
    </section>
  `;
  app.querySelectorAll("[data-profile]").forEach((button) => {
    button.addEventListener("click", () => {
      setActiveProfile(button.dataset.profile);
      showHome();
    });
  });
  document.getElementById("profile-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("profile-name").value;
    if (createProfile(name)) showHome();
  });
}

function showHome() {
  const profile = getActiveProfile();
  if (!profile) {
    showProfiles();
    return;
  }

  clearTimers();
  state.sectionId = null;
  state.mode = "home";
  state.savedAttempt = false;
  state.exam = null;
  setTimeTrack(false);
  setTopSide(profilePill(profile));
  const history = loadHistory();
  const stats = homeStats(history);
  const examMinutes = Math.round(SECTIONS.reduce((sum, section) => sum + (EXAM_SECONDS[section.id] || DEFAULT_TEST_SECONDS), 0) / 60);

  app.innerHTML = `
    <section class="home-head">
      <div>
        <h1>שלום, ${profile.name}</h1>
        <p class="lead">בחרו קטגוריה להתחלה. בכל קטגוריה: שתי דוגמאות עם הסבר, ואז חלק אמיתי עם שעון.</p>
      </div>
      <div class="home-actions">
        <button type="button" class="ghost" id="progress-btn">גרפי התקדמות</button>
        <button type="button" class="ghost" id="profiles-btn">החלפת פרופיל</button>
      </div>
    </section>

    <div class="stat-row">
      <div class="stat-card"><strong>${stats.week}</strong><span>תרגולים השבוע</span></div>
      <div class="stat-card"><strong>${stats.average === null ? "—" : `${stats.average}%`}</strong><span>ממוצע הצלחה</span></div>
      <div class="stat-card"><strong>${stats.streak === 1 ? "יום 1" : `${stats.streak} ימים`}</strong><span>רצף תרגול</span></div>
      <div class="stat-card"><strong>${stats.lastExam === null ? "—" : `${stats.lastExam}%`}</strong><span>מבחן מלא אחרון</span></div>
    </div>

    <div class="section-head">
      <h2>הקטגוריות</h2>
      <span>פס ירוק = רמה שתורגלה</span>
    </div>

    <div class="grid section-grid">
      ${SECTIONS.map((section, index) => {
        const levelMarks = LEVELS.map((level) => {
          const best = sectionBest(section.id, history, level.id);
          return `<span class="level-pill ${best ? "done" : ""}" title="${best ? `שיא ${best.percent}%` : "עדיין בלי תרגול"}">${level.title} ${levelBarsHtml(level.bars)}</span>`;
        }).join("");
        return `
          <button type="button" class="card section-card" data-section="${section.id}" style="--tone:${SECTION_TONES[index % SECTION_TONES.length]}">
            <div class="section-card-top">
              <span class="card-index">${String(index + 1).padStart(2, "0")}</span>
              <div class="card-levels">${levelMarks}</div>
            </div>
            <strong>${section.title}</strong>
            <span>${section.blurb}</span>
          </button>
        `;
      }).join("")}
      <button type="button" class="exam-banner" id="exam-btn">
        <div>
          <span class="exam-kicker">סימולציה</span>
          <strong>מבחן מלא</strong>
          <span>${SECTIONS.length} חלקים ברצף · כ־${examMinutes} דקות · רמה 1 או 2</span>
        </div>
        <span class="exam-banner-cta">התחלת מבחן</span>
      </button>
    </div>
  `;

  app.querySelectorAll("[data-section]").forEach((button) => {
    button.addEventListener("click", () => showSectionLevels(button.dataset.section));
  });
  document.getElementById("progress-btn").addEventListener("click", showProgress);
  document.getElementById("profiles-btn").addEventListener("click", showProfiles);
  document.getElementById("exam-btn").addEventListener("click", showExamIntro);
}

function showSectionLevels(sectionId) {
  clearTimers();
  state.sectionId = sectionId;
  state.mode = "levels";
  state.exam = null;
  setTimeTrack(false);
  const section = currentSection();
  const history = loadHistory();
  setTopSide(`<span class="badge">${section.title}</span>`);

  const practiced = LEVELS.some((level) => sectionBest(section.id, history, level.id));
  app.innerHTML = `
    <section class="panel narrow">
      <div class="meta-row">
        <p class="kicker">${section.title}</p>
        <span class="badge">בחירת רמה</span>
      </div>
      <h2 class="page-title">בחרו רמה</h2>
      <p class="lead">${section.blurb}</p>
      <div class="info-box"><i>i</i><span>${section.instruction}</span></div>
      <div class="level-pick-grid">
        ${LEVELS.map((level) => {
          const best = sectionBest(section.id, history, level.id);
          const latest = sectionLatest(section.id, history, level.id);
          const stats = best
            ? `שיא ${best.percent}%${latest ? ` · אחרון ${latest.percent}%` : ""}`
            : "עדיין בלי תרגול";
          const draw = DRAW[level.id] || DRAW.hard;
          const prevLevel = state.level;
          state.level = level.id;
          const seconds = sectionSeconds(section);
          state.level = prevLevel;
          return `
            <button type="button" class="level-pick level-${level.id} ${level.id === "easy" && !practiced ? "recommended" : ""}" data-level="${level.id}">
              <div class="level-pick-top">
                ${levelBarsHtml(level.bars, level.title)}
                ${level.id === "easy" && !practiced ? '<span class="badge">מומלץ להתחלה</span>' : ""}
              </div>
              <strong>${level.title}</strong>
              <span class="level-tagline">${LEVEL_TAGLINES[level.id] || ""}</span>
              <span class="level-meta">${section.hasManual ? "" : `${draw.examples} דוגמאות · `}${draw.test} שאלות · ${formatClock(seconds)} דקות</span>
              <span class="meter"><i style="width:${best ? best.percent : 0}%"></i></span>
              <span class="mini-progress-label ${best ? "" : "muted-label"}">${stats}</span>
            </button>
          `;
        }).join("")}
      </div>
      <div class="actions">
        <button type="button" class="ghost" id="back-home">חזרה לחלקים</button>
      </div>
    </section>
  `;

  app.querySelectorAll("[data-level]").forEach((button) => {
    button.addEventListener("click", () => openSection(sectionId, button.dataset.level));
  });
  document.getElementById("back-home").addEventListener("click", showHome);
}

function examRowLevel(row) {
  return row.level === "easy" ? "easy" : "hard";
}

function showExamIntro() {
  setTimeTrack(false);
  setTopSide(`<span class="badge">מבחן מלא</span>`);
  const exams = loadHistory().filter((row) => row.kind === "exam");
  app.innerHTML = `
    <section class="panel gate">
      <p class="kicker">סימולציה</p>
      <h2>מבחן מלא ברצף</h2>
      <p class="lead">כל הקטגוריות ברצף. בסוף יופיע סיכום. בחרו רמה כדי להתחיל.</p>
      <ul class="exam-list">
        ${SECTIONS.map((section, index) => `
          <li><strong>${index + 1}. ${section.title}</strong> · ${formatMinutesLabel(EXAM_SECONDS[section.id] || DEFAULT_TEST_SECONDS)} · ${DRAW.exam.test} שאלות</li>
        `).join("")}
      </ul>
      <div class="level-pick-grid">
        ${LEVELS.map((level) => {
          const rows = exams.filter((row) => examRowLevel(row) === level.id);
          const best = rows.reduce((top, row) => (!top || row.percent > top.percent ? row : top), null);
          const latest = rows[rows.length - 1];
          const stats = best
            ? `שיא ${best.percent}% · אחרון ${latest.percent}%`
            : "עדיין בלי מבחן";
          return `
            <button type="button" class="level-pick" data-exam-level="${level.id}">
              ${levelBarsHtml(level.bars, level.title)}
              <strong>מבחן מלא · ${level.title}</strong>
              <span class="mini-progress-label ${best ? "" : "muted-label"}">${stats}</span>
            </button>
          `;
        }).join("")}
      </div>
      <div class="actions" style="justify-content:center">
        <button type="button" class="ghost" id="back-home">חזרה</button>
      </div>
    </section>
  `;
  app.querySelectorAll("[data-exam-level]").forEach((button) => {
    button.addEventListener("click", () => startExam(button.dataset.examLevel));
  });
  document.getElementById("back-home").addEventListener("click", showHome);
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
  state.session = drawSessionQuestions(sectionId, exam.level, "exam");
  const section = currentSection();
  if (section?.hasManual) {
    renderExamManual();
    return;
  }
  renderExamGate();
}

function renderExamManual() {
  const section = currentSection();
  const exam = state.exam;
  setTimeTrack(false);
  setTopSide(`<span class="badge">מבחן · ${exam.index + 1}/${exam.sectionIds.length}</span>`);
  app.innerHTML = `
    <section class="panel">
      <div class="meta-row">
        <p class="kicker">${section.title}</p>
        <span class="badge">קריאת מסמך</span>
      </div>
      <p class="progress">במבחן המלא קוראים את המסמך ואז עוברים ישר לשעון — בלי דוגמאות.</p>
      ${renderNabiyaManual()}
      <div class="actions">
        <button type="button" class="primary" id="exam-manual-next">המשך לחלק המתוזמן</button>
      </div>
    </section>
  `;
  document.getElementById("exam-manual-next").addEventListener("click", () => startTest({ skipExamples: true }));
}

function renderExamGate() {
  const section = currentSection();
  const exam = state.exam;
  const count = testQuestions().length;
  setTimeTrack(false);
  setTopSide(`<span class="badge">מבחן · ${exam.index + 1}/${exam.sectionIds.length}</span>`);
  app.innerHTML = `
    <section class="panel gate">
      <p class="kicker">${section.title}</p>
      <h2>חלק ${exam.index + 1} מתוך ${exam.sectionIds.length}</h2>
      <p class="lead">${count} שאלות · ${formatMinutesLabel(sectionSeconds(section))} · <span class="inline-level">${levelBadge()}</span></p>
      <div class="actions" style="justify-content:center">
        <button type="button" class="primary" id="start-test">התחלת החלק</button>
      </div>
    </section>
  `;
  document.getElementById("start-test").addEventListener("click", () => startTest({ skipExamples: true }));
}

function finishExam() {
  const exam = state.exam;
  clearTimers();
  setTimeTrack(false);
  const totalCorrect = exam.results.reduce((sum, row) => sum + row.correct, 0);
  const totalQuestions = exam.results.reduce((sum, row) => sum + row.total, 0);
  const percent = totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  const history = loadHistory();
  history.push({
    id: Date.now(),
    sectionId: "exam",
    kind: "exam",
    level: exam.level,
    correct: totalCorrect,
    answered: totalCorrect,
    total: totalQuestions,
    percent,
    parts: exam.results,
    at: new Date().toISOString(),
  });
  saveHistory(history);
  state.mode = "exam-results";
  setTopSide('<span class="badge">סיכום מבחן</span>');
  app.innerHTML = `
    <section class="panel">
      <p class="kicker">מבחן מלא · ${levelBarsHtml(exam.level)} ${LEVELS.find((item) => item.id === exam.level)?.title || ""}</p>
      <h2>המבחן הסתיים</h2>
      <div class="stats">
        <div class="stat"><strong>${percent}%</strong><span>ציון כולל</span></div>
        <div class="stat"><strong>${totalCorrect}</strong><span>תשובות נכונות</span></div>
        <div class="stat"><strong>${totalQuestions}</strong><span>סה״כ שאלות</span></div>
      </div>
      <div class="exam-results">
        ${exam.results.map((row) => {
          const title = SECTIONS.find((section) => section.id === row.sectionId)?.title || row.sectionId;
          return `
            <div class="exam-result-row">
              <span>${title}</span>
              <strong>${row.percent}%</strong>
              <span class="muted-label">${row.correct}/${row.total}</span>
            </div>
          `;
        }).join("")}
      </div>
      <div class="actions">
        <button type="button" class="primary" id="back-home">חזרה לחלקים</button>
        <button type="button" class="ghost" id="progress-btn">גרפים</button>
      </div>
    </section>
  `;
  state.exam = null;
  document.getElementById("back-home").addEventListener("click", showHome);
  document.getElementById("progress-btn").addEventListener("click", showProgress);
}

function showProgress() {
  clearTimers();
  state.mode = "progress";
  setTimeTrack(false);
  const profile = getActiveProfile();
  setTopSide(`<span class="badge">${profile ? profile.name : "התקדמות"}</span>`);
  const history = loadHistory();
  const level = state.progressLevel === "hard" ? "hard" : "easy";
  const practice = history.filter((row) => isPracticeRow(row) && row.level === level);
  const exams = history.filter((row) => row.kind === "exam" && examRowLevel(row) === level);

  const sectionCharts = SECTIONS.map((section) => {
    const rows = practice.filter((row) => row.sectionId === section.id).slice(-8);
    const best = sectionBest(section.id, practice, level);
    const latest = sectionLatest(section.id, practice, level);
    const chart = rows.length
      ? renderBarChart(rows.map((row, index) => ({
        label: `ניסיון ${index + 1}`,
        value: row.percent,
        empty: false,
      })), `התקדמות ${section.title}`)
      : `<div class="chart-empty">עדיין אין תרגול ברמה הזו בקטגוריה הזו.</div>`;
    return `
      <div class="chart-block section-progress">
        <div class="section-progress-head">
          <h3>${section.title}</h3>
          <span class="mini-progress-label ${best ? "" : "muted-label"}">
            ${best ? `שיא ${best.percent}% · אחרון ${latest.percent}%` : "אין נתונים"}
          </span>
        </div>
        ${chart}
      </div>
    `;
  }).join("");

  app.innerHTML = `
    <section class="panel">
      <div class="meta-row">
        <p class="kicker">מעקב תרגול</p>
        <span class="badge">${practice.length} תרגולים ברמה זו</span>
      </div>
      <h2>גרפי התקדמות</h2>
      <p class="lead">בחרו רמה לצפייה.</p>

      <div class="progress-level-toggle" role="group" aria-label="רמת גרפים">
        ${LEVELS.map((item) => `
          <button type="button" class="progress-level-btn ${level === item.id ? "active" : ""}" data-progress-level="${item.id}">
            ${levelBarsHtml(item.bars, item.title)}
            <span>${item.title}</span>
          </button>
        `).join("")}
      </div>

      ${sectionCharts}

      <div class="chart-block">
        <h3>מבחנים מלאים · ${LEVELS.find((item) => item.id === level)?.title || ""}</h3>
        ${exams.length ? renderBarChart(exams.slice(-8).map((row) => ({
          label: formatShortDate(row.at),
          value: row.percent,
          empty: false,
        })), "ציוני מבחן מלא") : `<div class="chart-empty">עדיין אין מבחן מלא ברמה הזו בפרופיל הזה.</div>`}
      </div>

      <div class="actions">
        <button type="button" class="ghost" id="back-home">חזרה לחלקים</button>
        <button type="button" class="ghost" id="clear-history" ${history.length ? "" : "disabled"}>מחיקת היסטוריה של הפרופיל</button>
      </div>
    </section>
  `;

  app.querySelectorAll("[data-progress-level]").forEach((button) => {
    button.addEventListener("click", () => {
      state.progressLevel = button.dataset.progressLevel;
      showProgress();
    });
  });
  document.getElementById("back-home").addEventListener("click", showHome);
  document.getElementById("clear-history").addEventListener("click", () => {
    if (!history.length) return;
    if (window.confirm("למחוק את כל היסטוריית התרגול של הפרופיל הפעיל?")) {
      saveHistory([]);
      showProgress();
    }
  });
}

function renderBarChart(rows, ariaLabel) {
  const width = 640;
  const height = Math.max(180, 36 + rows.length * 42);
  const left = 128;
  const right = 56;
  const top = 12;
  const barH = 22;
  const gap = 20;
  const maxBar = width - left - right;

  const bars = rows.map((row, index) => {
    const y = top + index * (barH + gap);
    const w = Math.max(row.empty ? 0 : (row.value / 100) * maxBar, row.empty ? 0 : 4);
    const fill = row.empty ? "#d7e0ea" : row.value >= 70 ? "#1b7a4a" : row.value >= 40 ? "#1f4e79" : "#b45309";
    return `
      <text x="${left - 12}" y="${y + barH / 2 + 4}" text-anchor="end" class="chart-label">${escapeXml(row.label)}</text>
      <rect x="${left}" y="${y}" width="${maxBar}" height="${barH}" rx="8" fill="#eef3f7"></rect>
      <rect x="${left}" y="${y}" width="${w}" height="${barH}" rx="8" fill="${fill}"></rect>
      <text x="${left + maxBar + 8}" y="${y + barH / 2 + 4}" class="chart-value">${row.empty ? "—" : `${row.value}%`}</text>
    `;
  }).join("");

  return `
    <div class="chart-card">
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${ariaLabel}">
        ${bars}
      </svg>
    </div>
  `;
}

function renderTrendChart(history) {
  if (!history.length) {
    return `<div class="chart-empty">עדיין אין ניסיונות. סיימו חלק אמיתי כדי לראות מגמה.</div>`;
  }

  const points = history.slice(-24);
  const width = 640;
  const height = 220;
  const padX = 36;
  const padY = 28;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const coords = points.map((row, index) => {
    const x = padX + (points.length === 1 ? plotW / 2 : (index / (points.length - 1)) * plotW);
    const y = padY + plotH - (row.percent / 100) * plotH;
    return { x, y, row };
  });

  const line = coords.map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");
  const area = `${line} L${coords[coords.length - 1].x},${padY + plotH} L${coords[0].x},${padY + plotH} Z`;
  const dots = coords.map((point) => {
    const title = SECTIONS.find((section) => section.id === point.row.sectionId)?.title || point.row.sectionId;
    return `<circle cx="${point.x}" cy="${point.y}" r="5" fill="#1f4e79">
      <title>${escapeXml(title)} · ${point.row.percent}% · ${formatShortDate(point.row.at)}</title>
    </circle>`;
  }).join("");

  const firstLabel = formatShortDate(points[0].at);
  const lastLabel = formatShortDate(points[points.length - 1].at);

  return `
    <div class="chart-card">
      <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="מגמת אחוזי הצלחה לאורך הניסיונות האחרונים">
        <line x1="${padX}" y1="${padY}" x2="${padX}" y2="${padY + plotH}" stroke="#d7e0ea"/>
        <line x1="${padX}" y1="${padY + plotH}" x2="${padX + plotW}" y2="${padY + plotH}" stroke="#d7e0ea"/>
        <line x1="${padX}" y1="${padY + plotH / 2}" x2="${padX + plotW}" y2="${padY + plotH / 2}" stroke="#e8eef3" stroke-dasharray="4 4"/>
        <text x="${padX - 8}" y="${padY + 4}" text-anchor="end" class="chart-axis">100</text>
        <text x="${padX - 8}" y="${padY + plotH / 2 + 4}" text-anchor="end" class="chart-axis">50</text>
        <text x="${padX - 8}" y="${padY + plotH}" text-anchor="end" class="chart-axis">0</text>
        <path d="${area}" fill="rgba(31,78,121,0.12)"></path>
        <path d="${line}" fill="none" stroke="#1f4e79" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></path>
        ${dots}
        <text x="${padX}" y="${height - 6}" class="chart-axis">${escapeXml(firstLabel)}</text>
        <text x="${padX + plotW}" y="${height - 6}" text-anchor="end" class="chart-axis">${escapeXml(lastLabel)}</text>
      </svg>
      <p class="chart-caption">עד 24 הניסיונות האחרונים · מעבר על נקודה מציג חלק ותאריך</p>
    </div>
  `;
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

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
  };
}

function saveCurrentAttempt() {
  if (state.savedAttempt || !state.sectionId) return;
  const score = scoreCurrentAttempt();
  const history = loadHistory();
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
  state.savedAttempt = true;
}

function openSection(sectionId, levelId = state.level) {
  clearTimers();
  state.sectionId = sectionId;
  state.level = levelId || "easy";
  state.manualOpen = false;
  state.exam = null;
  state.session = drawSessionQuestions(sectionId, state.level, "practice");
  const section = currentSection();
  if (section?.hasManual) {
    renderManualIntro();
    return;
  }
  startExamples(sectionId);
}

function renderManualIntro() {
  const section = currentSection();
  state.mode = "manual";
  setTimeTrack(false);
  setTopSide(`<span class="badge">מסמך</span>`);
  app.innerHTML = `
    <section class="panel">
      <div class="meta-row">
        <p class="kicker">${section.title}</p>
        <span class="badge">קריאת מסמך</span>
      </div>
      <p class="progress">קראו את המפרט עד הסוף. כדאי לסכם בדף נתונים: חלקים, גדלים, סדר בדיקות ומצבי לוח. בלי המסמך אין משמעות לשאלות.</p>
      ${renderNabiyaManual()}
      <div class="actions">
        <button type="button" class="primary" id="manual-continue">המשך לדוגמאות</button>
        <button type="button" class="ghost" id="back-home">חזרה לחלקים</button>
      </div>
    </section>
  `;
  document.getElementById("manual-continue").addEventListener("click", () => startExamples(section.id));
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
        <rect x="${x}" y="${y}" width="18" height="18" rx="3" fill="${occupied ? "#d8ebe0" : "#f4f7fa"}" stroke="#1f4e79" stroke-width="1"/>
        ${occupied ? `
          <path d="M${x + 9} ${y + 14} V${y + 8}" stroke="#2f6b4f" stroke-width="1.6" stroke-linecap="round"/>
          <ellipse cx="${x + 9}" cy="${y + 6}" rx="4.5" ry="3.2" fill="#3f8f63"/>
          <ellipse cx="${x + 6}" cy="${y + 7.5}" rx="3.2" ry="2.2" fill="#4ea572"/>
          <ellipse cx="${x + 12}" cy="${y + 7.5}" rx="3.2" ry="2.2" fill="#4ea572"/>
        ` : ""}
      `);
    }
  }

  return `
    <svg class="irrigation-scene" viewBox="0 0 560 260" role="img" aria-label="הדמיית מערכת השקייה בחממה">
      <defs>
        <linearGradient id="gh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e8f3fb"/>
          <stop offset="100%" stop-color="#f7fafc"/>
        </linearGradient>
        <linearGradient id="tank-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7ec8e8"/>
          <stop offset="100%" stop-color="#3a8bb8"/>
        </linearGradient>
        <linearGradient id="tank-fert" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c9e87e"/>
          <stop offset="100%" stop-color="#7aa32e"/>
        </linearGradient>
        <linearGradient id="tank-guard" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f0c27a"/>
          <stop offset="100%" stop-color="#c45c26"/>
        </linearGradient>
        <linearGradient id="machine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f8fbfe"/>
          <stop offset="100%" stop-color="#d7e4ef"/>
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="560" height="260" rx="18" fill="url(#gh-sky)"/>
      <path d="M20 40 Q280 8 540 40 V70 Q280 42 20 70 Z" fill="#d9eaf6" opacity="0.85"/>
      <rect x="18" y="198" width="524" height="44" rx="8" fill="#cbb89a"/>
      <rect x="18" y="198" width="524" height="10" fill="#b79f7d"/>

      <!-- tanks -->
      <g class="irr-tank">
        <rect x="28" y="88" width="44" height="88" rx="8" fill="url(#tank-water)" stroke="#1f4e79" stroke-width="2"/>
        <rect x="34" y="96" width="32" height="28" rx="4" fill="#dff3fb" opacity="0.55"/>
        <circle cx="50" cy="78" r="10" fill="#5aaad4" stroke="#1f4e79" stroke-width="2"/>
        <text x="50" y="192" text-anchor="middle" font-size="11" font-weight="700" fill="#1f4e79">מים</text>
      </g>
      <g class="irr-tank">
        <rect x="84" y="88" width="44" height="88" rx="8" fill="url(#tank-fert)" stroke="#1f4e79" stroke-width="2"/>
        <rect x="90" y="96" width="32" height="28" rx="4" fill="#eef8d4" opacity="0.55"/>
        <circle cx="106" cy="78" r="10" fill="#8fbf3a" stroke="#1f4e79" stroke-width="2"/>
        <text x="106" y="192" text-anchor="middle" font-size="11" font-weight="700" fill="#1f4e79">דשן</text>
      </g>
      <g class="irr-tank">
        <rect x="140" y="88" width="44" height="88" rx="8" fill="url(#tank-guard)" stroke="#1f4e79" stroke-width="2"/>
        <rect x="146" y="96" width="32" height="28" rx="4" fill="#f8e4c8" opacity="0.55"/>
        <circle cx="162" cy="78" r="10" fill="#d98445" stroke="#1f4e79" stroke-width="2"/>
        <text x="162" y="192" text-anchor="middle" font-size="11" font-weight="700" fill="#1f4e79">מגן</text>
      </g>

      <!-- pipes into processor -->
      <path class="irr-flow" d="M72 130 H198" stroke="#3a8bb8" stroke-width="5" stroke-linecap="round"/>
      <path class="irr-flow" d="M128 130 H198" stroke="#7aa32e" stroke-width="5" stroke-linecap="round"/>
      <path class="irr-flow" d="M184 130 H198" stroke="#c45c26" stroke-width="5" stroke-linecap="round"/>

      <!-- dosing processor -->
      <g>
        <rect x="198" y="78" width="92" height="100" rx="14" fill="url(#machine)" stroke="#1f4e79" stroke-width="2.2"/>
        <rect x="210" y="92" width="68" height="36" rx="8" fill="#1c2430"/>
        <text x="244" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="#9fe7c4">מינון</text>
        <circle cx="220" cy="150" r="6" fill="#3f8f63"/>
        <circle cx="244" cy="150" r="6" fill="#f0b089"/>
        <circle cx="268" cy="150" r="6" fill="#6fa8d6"/>
        <text x="244" y="172" text-anchor="middle" font-size="11" font-weight="700" fill="#1f4e79">מעבד</text>
      </g>

      <!-- hose to tray -->
      <path class="irr-flow" d="M290 128 C310 128 310 108 330 108" stroke="#1f4e79" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="330" cy="108" r="5" fill="#3a8bb8"/>

      <!-- planting tray 4x6 -->
      <g>
        <rect x="308" y="62" width="148" height="116" rx="12" fill="#8b6a45" stroke="#1f4e79" stroke-width="2"/>
        <rect x="314" y="68" width="136" height="104" rx="8" fill="#6e5134"/>
        ${cells.join("")}
        <text x="382" y="192" text-anchor="middle" font-size="11" font-weight="700" fill="#1f4e79">משטח שתילה 4×6</text>
      </g>

      <!-- status panel -->
      <g>
        <rect x="478" y="78" width="64" height="100" rx="12" fill="#1c2430" stroke="#1f4e79" stroke-width="2"/>
        <rect x="486" y="90" width="48" height="28" rx="6" fill="#123526"/>
        <text x="510" y="108" text-anchor="middle" font-size="11" font-weight="700" fill="#6ee7a8">תקין</text>
        <rect x="490" y="130" width="12" height="12" rx="3" fill="#3f8f63"/>
        <rect x="508" y="130" width="12" height="12" rx="3" fill="#f0b089"/>
        <rect x="526" y="130" width="12" height="12" rx="3" fill="#e36b6b"/>
        <text x="510" y="164" text-anchor="middle" font-size="10" font-weight="700" fill="#d7e4ef">לוח חיווי</text>
      </g>
      <path d="M456 128 H478" stroke="#1f4e79" stroke-width="3"/>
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
        <figcaption>הדמיית התחנה: מיכלים וצינורות → מעבד מינון → מגש שתילים 4×6 ולוח חיווי</figcaption>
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
      <button type="button" class="ghost" id="toggle-manual">${state.manualOpen ? "הסתרת המסמך" : "פתיחת המסמך"}</button>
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
  });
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

function startExamples(sectionId) {
  clearTimers();
  state.sectionId = sectionId;
  state.mode = "examples";
  state.exampleIndex = 0;
  state.manualOpen = false;
  if (!state.session.examples?.length && !state.exam) {
    state.session = drawSessionQuestions(sectionId, state.level, "practice");
  }
  setTimeTrack(false);
  setTopSide(`<span class="badge">דוגמאות · ${levelTitle()}</span>`);
  renderExample();
}

function levelBadge() {
  return `${levelBarsHtml(state.level)} <span>${levelTitle()}</span>`;
}

function renderExample() {
  const section = currentSection();
  const examples = exampleQuestions();
  const question = examples[state.exampleIndex];
  const last = state.exampleIndex === examples.length - 1;

  app.innerHTML = `
    ${stepperHtml(Math.min(state.exampleIndex, 1))}
    <section class="panel">
      <div class="meta-row">
        <p class="kicker">${section.title}</p>
        <span class="badge badge-level">${levelTitle()} · דוגמה ${state.exampleIndex + 1}/${examples.length}</span>
      </div>
      <p class="progress">${section.instruction}</p>
      ${manualToggleHtml()}
      ${renderBody(section.id, question)}
      <div id="feedback" class="feedback info">בחרו תשובה כדי לראות הסבר.</div>
      <div class="actions">
        <button type="button" class="primary" id="example-next" hidden>${last ? "המשך לחלק האמיתי" : "לדוגמה הבאה"}</button>
        <button type="button" class="ghost" id="back-home">חזרה לחלקים</button>
      </div>
    </section>
  `;

  bindManualToggle();
  bindExampleChoices(question);
  document.getElementById("back-home").addEventListener("click", showHome);
  document.getElementById("example-next").addEventListener("click", () => {
    if (last) {
      renderGate();
      return;
    }
    state.exampleIndex += 1;
    renderExample();
  });
}

function boxesSolutionHtml(question, { id = "boxes" } = {}) {
  return `
    <div class="boxes-solution" data-boxes-solution="${id}">
      <div class="boxes-figure" data-boxes-view="marked">
        ${renderCubes(question, { highlightTouches: true })}
      </div>
      <div class="boxes-figure" data-boxes-view="plain" hidden>
        ${renderCubes(question)}
      </div>
      <p class="touch-legend">אדום = התיבה המסומנת · זהב = תיבות שנוגעות בפאה שלמה · ${boxesExplain(question)}</p>
      <div class="boxes-view-toggle" role="group" aria-label="תצוגת פתרון">
        <button type="button" class="ghost boxes-view-btn active" data-boxes-mode="marked">עם סימון</button>
        <button type="button" class="ghost boxes-view-btn" data-boxes-mode="plain">בלי סימון</button>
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
        const mode = button.dataset.boxesMode;
        const showMarked = mode === "marked";
        if (marked) marked.hidden = !showMarked;
        if (plain) plain.hidden = showMarked;
        wrap.querySelectorAll("[data-boxes-mode]").forEach((item) => {
          item.classList.toggle("active", item === button);
        });
      });
    });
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

      const feedback = document.getElementById("feedback");
      feedback.className = `feedback ${correct ? "ok" : "bad"}`;
      const explain = state.sectionId === "boxes" ? boxesExplain(question) : (question.explain || "");
      feedback.textContent = correct
        ? `נכון. ${explain}`
        : `לא מדויק. התשובה היא ${displayAnswer(question)}. ${explain}`;

      const next = document.getElementById("example-next");
      if (next) next.hidden = false;
    });
  });
}

function renderGate() {
  const section = currentSection();
  const count = testQuestions().length;
  const seconds = sectionSeconds(section);
  const warnNote = section.hasManual
    ? " המסמך זמין גם בזמן המבחן דרך כפתור פתיחה."
    : "";
  setTopSide(`<span class="badge">${section.title} · ${levelTitle()}</span>`);
  app.innerHTML = `
    <section class="panel gate">
      <p class="kicker">${section.title}</p>
      <h2>מוכנים לחלק האמיתי?</h2>
      <p class="lead"><span class="inline-level">${levelBadge()}</span> · ${count} שאלות · ${formatMinutesLabel(seconds)}.${warnNote}</p>
      <div class="actions" style="justify-content:center">
        <button type="button" class="primary" id="start-test">התחלת החלק האמיתי</button>
        <button type="button" class="ghost" id="back-home">חזרה לחלקים</button>
      </div>
    </section>
  `;
  document.getElementById("start-test").addEventListener("click", () => startTest());
  document.getElementById("back-home").addEventListener("click", showHome);
}

function startTest() {
  clearTimers();
  const questions = testQuestions();
  state.mode = "test";
  state.testIndex = 0;
  state.answers = questions.map(() => null);
  state.remaining = sectionSeconds();
  state.manualOpen = false;
  state.savedAttempt = false;
  setTimeTrack(true);
  startTimer();
  renderTest();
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
  const minutes = Math.floor(Math.max(state.remaining, 0) / 60);
  const seconds = String(Math.max(state.remaining, 0) % 60).padStart(2, "0");
  const urgentAt = Math.max(20, Math.round(total * 0.08));
  const warnAt = Math.max(45, Math.round(total * 0.2));
  const cls = state.remaining <= urgentAt ? "urgent" : state.remaining <= warnAt ? "warn" : "";
  const ratio = Math.max(state.remaining, 0) / total;
  const examLabel = state.exam
    ? ` · מבחן ${state.exam.index + 1}/${state.exam.sectionIds.length}`
    : ` · ${levelTitle()}`;
  setTopSide(`
    <span class="timer ${cls}" id="timer-chip">${minutes}:${seconds}</span>
    <span>${currentSection().title}${examLabel}</span>
  `);
  const fill = document.getElementById("time-fill");
  if (fill) {
    fill.style.width = `${ratio * 100}%`;
    fill.className = `time-fill ${cls}`;
  }
}

function renderTest() {
  const section = currentSection();
  const questions = testQuestions();
  const question = questions[state.testIndex];
  const selected = state.answers[state.testIndex];

  app.innerHTML = `
    <section class="panel">
      <div class="meta-row">
        <p class="kicker">${section.title}</p>
        <span class="badge">שאלה ${state.testIndex + 1} מתוך ${questions.length}</span>
      </div>
      <div class="q-dots" aria-hidden="true">
        ${questions.map((_, i) => `<i class="${i === state.testIndex ? "current" : state.answers[i] !== null ? "answered" : ""}"></i>`).join("")}
      </div>
      <p class="progress">${section.instruction}</p>
      ${manualToggleHtml()}
      ${renderBody(section.id, question, selected)}
      <div class="test-footer">
        <div class="nav-row">
          <button type="button" class="ghost" id="prev-btn" ${state.testIndex === 0 ? "disabled" : ""}>הקודמת</button>
          <button type="button" class="ghost" id="next-btn" ${state.testIndex === questions.length - 1 ? "disabled" : ""}>הבאה</button>
        </div>
        <div class="nav-row">
          <button type="button" class="primary" id="finish-btn">סיום מוקדם</button>
          <button type="button" class="ghost" id="back-home">יציאה לחלקים</button>
        </div>
      </div>
    </section>
  `;

  bindManualToggle();
  bindTestChoices();
  document.getElementById("prev-btn").addEventListener("click", () => moveTest(-1));
  document.getElementById("next-btn").addEventListener("click", () => moveTest(1));
  document.getElementById("finish-btn").addEventListener("click", finishTest);
  document.getElementById("back-home").addEventListener("click", showHome);
}

function bindTestChoices() {
  app.querySelectorAll("[data-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      if (state.mode !== "test") return;
      state.answers[state.testIndex] = button.dataset.choice;
      app.querySelectorAll("[data-choice]").forEach((item) => item.classList.remove("selected"));
      button.classList.add("selected");

      if (state.autoNextId) clearTimeout(state.autoNextId);
      if (state.testIndex < testQuestions().length - 1) {
        state.autoNextId = setTimeout(() => {
          state.testIndex += 1;
          renderTest();
        }, AUTO_NEXT_MS);
      } else {
        state.autoNextId = setTimeout(finishTest, AUTO_NEXT_MS);
      }
    });
  });
}

function moveTest(delta) {
  if (state.autoNextId) {
    clearTimeout(state.autoNextId);
    state.autoNextId = null;
  }
  const next = state.testIndex + delta;
  if (next < 0 || next >= testQuestions().length) return;
  state.testIndex = next;
  renderTest();
}

function finishTest() {
  clearTimers();
  setTimeTrack(false);
  saveCurrentAttempt();
  if (state.exam) {
    const exam = state.exam;
    const last = exam.index >= exam.sectionIds.length - 1;
    setTopSide(`<span class="badge">מבחן · ${exam.index + 1}/${exam.sectionIds.length}</span>`);
    const score = exam.results[exam.results.length - 1];
    app.innerHTML = `
      <section class="panel gate">
        <p class="kicker">${currentSection().title}</p>
        <h2>${last ? "החלק האחרון הסתיים" : "החלק הסתיים"}</h2>
        <p class="lead">בחלק הזה: ${score.correct}/${score.total} נכונות (${score.percent}%).${last ? " עברו לסיכום המבחן." : " ממשיכים לחלק הבא בלי הסברים מפורטים."}</p>
        <div class="actions" style="justify-content:center">
          <button type="button" class="primary" id="exam-next">${last ? "לסיכום המבחן" : "לחלק הבא"}</button>
        </div>
      </section>
    `;
    document.getElementById("exam-next").addEventListener("click", () => {
      state.exam.index += 1;
      beginExamSection();
    });
    return;
  }
  state.mode = "results";
  setTopSide(`<span class="badge">תוצאות · ${levelTitle()}</span>`);
  renderResults();
}

function resultStatus(sectionId, question, selected) {
  const hasAnswer = selected !== null && selected !== undefined;
  if (!hasAnswer) return "skip";
  return String(selected) === expectedAnswer(sectionId, question) ? "ok" : "bad";
}

function renderResults(selectedIndex = null) {
  const section = currentSection();
  const questions = testQuestions();
  let correct = 0;
  let answered = 0;

  const statuses = questions.map((question, index) => {
    const selected = state.answers[index];
    const status = resultStatus(section.id, question, selected);
    if (status !== "skip") answered += 1;
    if (status === "ok") correct += 1;
    return status;
  });

  const cells = questions.map((_, index) => `
    <button type="button" class="result-cell ${statuses[index]} ${selectedIndex === index ? "active" : ""}" data-result="${index}">
      ${index + 1}
    </button>
  `).join("");

  let detail = `<div class="result-detail muted">לחצו על מספר שאלה כדי לראות הסבר.</div>`;
  if (selectedIndex !== null) {
    const question = questions[selectedIndex];
    const selected = state.answers[selectedIndex];
    const status = statuses[selectedIndex];
    const statusText = status === "ok" ? "נכון" : status === "bad" ? "לא מדויק" : "לא נענתה";
    const hasAnswer = selected !== null && selected !== undefined;
    detail = `
      <div class="result-detail">
        <div class="review-head">
          <span>שאלה ${selectedIndex + 1}</span>
          <span class="status-tag ${status}">${statusText}</span>
        </div>
        <div class="review-body">
          ${reviewSnippet(section.id, question)}
          <div>התשובה שלך: ${hasAnswer ? formatChoice(section.id, question, selected) : "—"}</div>
          <div>תשובה נכונה: ${displayAnswer(question)}</div>
          <div>${section.id === "boxes" ? boxesExplain(question) : (question.explain || "")}</div>
        </div>
      </div>
    `;
  }

  app.innerHTML = `
    <section class="panel">
      <div class="meta-row">
        <p class="kicker">${section.title}</p>
        <span class="badge">סיכום</span>
      </div>
      <h2>החלק הסתיים</h2>
      <div class="stats">
        <div class="stat"><strong>${correct}</strong><span>תשובות נכונות</span></div>
        <div class="stat"><strong>${answered}</strong><span>שאלות שנענו</span></div>
        <div class="stat"><strong>${questions.length}</strong><span>סה״כ שאלות</span></div>
      </div>
      <div class="result-legend">
        <span><i class="swatch ok"></i> נכון</span>
        <span><i class="swatch bad"></i> שגוי</span>
        <span><i class="swatch skip"></i> לא נענה</span>
      </div>
      <div class="result-grid">${cells}</div>
      ${detail}
      <div class="actions">
        <button type="button" class="primary" id="retry-btn">תרגול נוסף בחלק הזה</button>
        <button type="button" class="ghost" id="progress-btn">גרפי התקדמות</button>
        <button type="button" class="ghost" id="back-home">חזרה לחלקים</button>
      </div>
    </section>
  `;

  app.querySelectorAll("[data-result]").forEach((button) => {
    button.addEventListener("click", () => renderResults(Number(button.dataset.result)));
  });
  bindBoxesSolutionToggle();
  document.getElementById("retry-btn").addEventListener("click", () => {
    state.savedAttempt = false;
    state.session = drawSessionQuestions(section.id, state.level, "practice");
    if (section.hasManual) {
      renderManualIntro();
      return;
    }
    startExamples(section.id);
  });
  document.getElementById("progress-btn").addEventListener("click", showProgress);
  document.getElementById("back-home").addEventListener("click", showHome);
}

function reviewSnippet(sectionId, question) {
  if (sectionId === "syntax") return `<div>${question.prompt}</div>`;
  if (sectionId === "pairs") return `<div dir="ltr">${question.left} · ${question.right}</div>`;
  if (sectionId === "numbers") {
    return `<div class="series series-compact" dir="ltr">${[...question.seq, "?"].map((item) => `<span class="series-term">${item}</span>`).join('<span class="series-arrow">→</span>')}</div>`;
  }
  if (sectionId === "shapes") {
    return `
      <div class="series series-shapes series-compact" dir="ltr">
        ${question.sequence.map((shape) => `<div class="shape-frame">${shapeSvg(shape)}</div>`).join('<span class="series-arrow">→</span>')}
        <span class="series-arrow">→</span>
        <span class="series-term series-ask">?</span>
      </div>
    `;
  }
  if (sectionId === "boxes") {
    return boxesSolutionHtml(question, { id: "review" });
  }
  if (sectionId === "cubes") {
    return `
      <div class="cube-review">
        ${renderCubeNet(question)}
        <div class="options-shapes">
          ${question.choices.map((view, index) => `
            <div class="shape-option ${index === question.answer ? "correct" : ""}">
              ${renderCubeView(question, view)}
              <span class="cube-option-label">${index + 1}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }
  if (sectionId === "matrix") {
    return `
      <div class="matrix-review">
        ${renderMatrixGrid(question)}
        <div class="options-shapes">
          ${question.choices.map((cell, index) => `
            <div class="shape-option ${index === question.answer ? "correct" : ""}">
              ${renderMatrixCell(cell)}
              <span class="cube-option-label">${index + 1}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }
  if (sectionId === "grid") return renderNumberGrid(question, true);
  if (sectionId === "nabiya") return `<div>${question.prompt}</div>`;
  return `
    <div class="diagram-wrap review-diagram">
      ${renderDiagram(question.diagram)}
      <div class="question-flow">${renderPrompt(question.prompt)}</div>
    </div>
  `;
}

function formatChoice(sectionId, question, selected) {
  if (sectionId === "shapes" || sectionId === "cubes" || sectionId === "matrix") return `אפשרות ${Number(selected) + 1}`;
  if (sectionId === "diagram") return diagramChoiceText(selected);
  return selected;
}

function renderBody(sectionId, question, selected = null) {
  if (sectionId === "syntax") {
    return `
      <div class="word-row">${question.list.map((word) => `<span class="chip">${word}</span>`).join("")}</div>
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
      ${choiceList(["זהה", "שונה"], selected)}
    `;
  }

  if (sectionId === "numbers") {
    const parts = [
      ...question.seq.map((num) => `<span class="series-term">${num}</span>`),
      `<span class="series-term series-ask">?</span>`,
    ];
    return `
      <div class="series" dir="ltr">
        ${parts.join('<span class="series-arrow" aria-hidden="true">→</span>')}
      </div>
      ${choiceList(question.choices, selected)}
    `;
  }

  if (sectionId === "shapes") {
    const parts = [
      ...question.sequence.map((shape) => `<div class="shape-frame">${shapeSvg(shape)}</div>`),
      `<span class="series-term series-ask">?</span>`,
    ];
    return `
      <div class="series series-shapes" dir="ltr">
        ${parts.join('<span class="series-arrow" aria-hidden="true">→</span>')}
      </div>
      <div class="options-shapes">
        ${question.choices.map((shape, index) => `
          <button type="button" class="shape-option ${String(selected) === String(index) ? "selected" : ""}" data-choice="${index}">
            <div class="shape-frame">${shapeSvg(shape)}</div>
          </button>
        `).join("")}
      </div>
    `;
  }

  if (sectionId === "boxes") {
    return `
      <div class="boxes-figure" id="boxes-figure">
        ${renderCubes(question)}
      </div>
      <p class="prompt">בכמה תיבות האדומה נוגעת בפאה שלמה? <span class="prompt-note">צלע או פינה לא נספרות</span></p>
      ${choiceList(["0", "1", "2", "3", "4", "5"], selected)}
    `;
  }

  if (sectionId === "nabiya") {
    return `
      <p class="prompt">${question.prompt}</p>
      ${choiceList(question.choices, selected)}
    `;
  }

  if (sectionId === "cubes") {
    return `
      <div class="cube-net-wrap">${renderCubeNet(question)}</div>
      <p class="prompt">איזו קובייה אפשר לקבל מקיפול הפריסה?</p>
      <div class="options-shapes">
        ${question.choices.map((view, index) => `
          <button type="button" class="shape-option ${String(selected) === String(index) ? "selected" : ""}" data-choice="${index}">
            ${renderCubeView(question, view)}
            <span class="cube-option-label">${index + 1}</span>
          </button>
        `).join("")}
      </div>
    `;
  }

  if (sectionId === "matrix") {
    return `
      ${renderMatrixGrid(question)}
      <p class="prompt">איזו משבצת משלימה את הלוח?</p>
      <div class="options-shapes">
        ${question.choices.map((cell, index) => `
          <button type="button" class="shape-option ${String(selected) === String(index) ? "selected" : ""}" data-choice="${index}">
            ${renderMatrixCell(cell)}
            <span class="cube-option-label">${index + 1}</span>
          </button>
        `).join("")}
      </div>
    `;
  }

  if (sectionId === "grid") {
    return `
      ${renderNumberGrid(question)}
      <p class="prompt">איזה מספר לא מופיע בלוח?</p>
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
    <div class="choices">
      ${question.choices.map((choice) => `
        <button type="button" class="choice ${String(selected) === String(choice) ? "selected" : ""}" data-choice="${choice}">${diagramChoiceHtml(choice)}</button>
      `).join("")}
    </div>
  `;
}

function choiceList(choices, selected = null) {
  return `
    <div class="choices">
      ${choices.map((choice) => `
        <button type="button" class="choice ${String(selected) === String(choice) ? "selected" : ""}" data-choice="${choice}">${choice}</button>
      `).join("")}
    </div>
  `;
}

function expectedAnswer(sectionId, question) {
  if (sectionId === "shapes") return String(question.answer);
  if (sectionId === "boxes") return String(faceTouches(question.cubes, question.target));
  return String(question.answer);
}

function displayAnswer(question) {
  if (["shapes", "cubes", "matrix"].includes(state.sectionId)) return `אפשרות ${question.answer + 1}`;
  if (state.sectionId === "boxes") return String(faceTouches(question.cubes, question.target));
  if (state.sectionId === "diagram") return diagramChoiceText(question.answer);
  return question.answer;
}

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
  if (!hits.length) return "אין תיבה עם פאה שלמה משותפת (צלע/פינה לא נספרות).";
  if (hits.length === 1) {
    return `פאה שלמה אחת בלבד (${hits[0].label}) — 1. צלע או פינה לא נספרות.`;
  }
  return `${hits.length} פאות שלמות: ${hits.map((hit) => hit.label).join(", ")}. צלע או פינה לא נספרות.`;
}

// Standard isometric voxels (painter’s algorithm):
// screen = ((x-y)*tw/2, (x+y)*th/2 - z*vh), sort by x+y+z far→near, only 3 faces, cull blocked neighbors.
// vh must NOT equal th: when equal, the back edge of a raised cube lands on the same screen
// line as the floor behind it, so you cannot tell if that blue is the back row or a second layer.
const ISO = { tw: 52, th: 26, vh: 34 };

function toScreen(x, y, z) {
  return [(x - y) * (ISO.tw / 2), (x + y) * (ISO.th / 2) - z * ISO.vh];
}

function polyFromScreen(corners, fill) {
  const points = corners.map((point) => point.join(",")).join(" ");
  return `<polygon points="${points}" fill="${fill}" stroke="#1a3f5c" stroke-width="0.85" stroke-linejoin="round"/>`;
}

function paintVoxel(cube, colors, occupied, polys, bounds) {
  const [x, y, z] = cube;
  const showLeft = !occupied.has(`${x},${y + 1},${z}`);
  const showRight = !occupied.has(`${x + 1},${y},${z}`);
  const showTop = !occupied.has(`${x},${y},${z + 1}`);
  if (!showLeft && !showRight && !showTop) return;

  // Face corners match the usual isometric voxel layout (top / +x right / +y left).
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

function renderCubes(question, options = {}) {
  const highlightTouches = Boolean(options.highlightTouches);
  const targetKey = question.target.join(",");
  const occupied = new Set(question.cubes.map((cube) => cube.join(",")));
  const touchKeys = new Set(
    highlightTouches
      ? touchingNeighbors(question.cubes, question.target).map((hit) => hit.pos.join(","))
      : [],
  );
  const blue = { top: "#6aa3d4", left: "#3a7aad", right: "#2a5f88" };
  const gold = { top: "#f0c24a", left: "#d9a31c", right: "#b8860b" };
  const red = { top: "#ff5a3c", left: "#d01810", right: "#9a100c" };

  // Back-to-front: lower x+y+z is farther from the (+x,+y,+z) camera.
  const cubes = question.cubes
    .slice()
    .sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));

  const polys = [];
  const bounds = { xs: [], ys: [] };
  cubes.forEach((cube) => {
    const key = cube.join(",");
    const colors = key === targetKey ? red : touchKeys.has(key) ? gold : blue;
    paintVoxel(cube, colors, occupied, polys, bounds);
  });

  if (!bounds.xs.length) {
    return `<svg class="cubes" viewBox="0 0 40 40" role="img" aria-label="מבנה תיבות תלת־ממדי"></svg>`;
  }

  const minX = Math.min(...bounds.xs) - 16;
  const minY = Math.min(...bounds.ys) - 16;
  const width = Math.max(...bounds.xs) - minX + 16;
  const height = Math.max(...bounds.ys) - minY + 16;

  return `<svg class="cubes" viewBox="${minX} ${minY} ${width} ${height}" role="img" aria-label="מבנה תיבות תלת־ממדי">${polys.join("")}</svg>`;
}

function renderPrompt(parts) {
  return parts.map((part) => {
    if (part.token) return tokenSvg(part.token);
    return `<span>${part.text}</span>`;
  }).join('<span class="flow-arrow">→</span>');
}

// Exam-style flow diagram: main line left→right (black arrows), vertical lines top→bottom
// (red when they bring their own input, black when they branch off the main line).
const FLOW_STYLE = { size: 30, gap: 96, fill: "#4f81bd", stroke: "#2f528f", red: "#e02020", black: "#1c1c1c", font: 19, charW: 13 };

function flowHalf(shape) {
  const s = FLOW_STYLE.size;
  if (shape === "square") return [s * 0.65, s * 0.5];
  if (shape === "star") return [s * 0.72, s * 0.72];
  if (shape === "ring") return [s * 0.58, s * 0.58];
  if (shape === "diamond") return [s * 0.58, s * 0.58];
  return [s * 0.5, s * 0.5];
}

function flowGlyph(shape, cx, cy, s = FLOW_STYLE.size) {
  const paint = `fill="${FLOW_STYLE.fill}" stroke="${FLOW_STYLE.stroke}" stroke-width="1.5"`;
  const pts = (list) => list.map(([x, y]) => `${cx + x * s},${cy + y * s}`).join(" ");
  if (shape === "circle") return `<circle cx="${cx}" cy="${cy}" r="${s / 2}" ${paint}/>`;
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
  const text = (x, y, value, anchor = "middle") => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${font}" font-weight="700" fill="#111" font-family="Arial, sans-serif">${value}</text>`;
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

  const hasLower = d.verticals.length > 0;
  const height = (hasLower ? lowerY + size / 2 + 76 : mainY + 30);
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

function diagramChoiceHtml(choice) {
  if (!String(choice).startsWith("seq:")) return choice;
  return `<span class="token-seq">${choice.slice(4).split(",").map(tokenSvg).join("")}</span>`;
}

function diagramChoiceText(choice) {
  if (!String(choice).startsWith("seq:")) return choice;
  return choice.slice(4).split(",").map((shape) => FLOW_SHAPE_NAMES[shape]).join(" ואז ");
}

function shapeSvg(shape) {
  const size = shape.size || 46;
  const fill = shape.fill || "#255f8f";
  const stroke = "#172033";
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
    inner = `<polygon points="12,26 36,26 36,18 52,32 36,46 36,38 12,38" fill="#255f8f" stroke="${stroke}" stroke-width="1.5"/>`;
  }

  const dotFill = fill === "#ffffff" ? "#172033" : "#ffffff";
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

if (getActiveProfile()) showHome();
else showProfiles();
