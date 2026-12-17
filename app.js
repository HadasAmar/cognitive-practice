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
  setTopSide(`<span>${profile.name}</span>`);
  const history = loadHistory();

  app.innerHTML = `
    <section class="hero-home">
      <div class="hero-home-copy">
        <h1>שלום, ${profile.name}</h1>
        <p class="lead">בחרו קטגוריה להתחלה.</p>
      </div>
      <div class="home-actions">
        <button type="button" class="ghost" id="progress-btn">גרפים</button>
        <button type="button" class="ghost" id="profiles-btn">החלפת פרופיל</button>
      </div>
    </section>

    <div class="grid section-grid">
      ${SECTIONS.map((section, index) => {
        const levelMarks = LEVELS.map((level) => {
          const best = sectionBest(section.id, history, level.id);
          return `<span class="card-level ${best ? "done" : ""}" title="${level.title}${best ? ` · שיא ${best.percent}%` : ""}">${levelBarsHtml(level.bars)}</span>`;
        }).join("");
        return `
          <button type="button" class="card section-card" data-section="${section.id}">
            <span class="card-index">${String(index + 1).padStart(2, "0")}</span>
            <strong>${section.title}</strong>
            <span>${section.blurb}</span>
            <div class="card-levels">${levelMarks}</div>
          </button>
        `;
      }).join("")}
    </div>

    <button type="button" class="exam-banner" id="exam-btn">
      <div>
        <strong>מבחן מלא</strong>
        <span>כל הקטגוריות ברצף</span>
      </div>
      <span class="exam-banner-cta">התחלה</span>
    </button>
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

  app.innerHTML = `
    <section class="panel">
      <div class="meta-row">
        <p class="kicker">${section.title}</p>
        <span class="badge">בחירת רמה</span>
      </div>
      <h2>בחרו רמה</h2>
      <div class="level-pick-grid">
        ${LEVELS.map((level) => {
          const best = sectionBest(section.id, history, level.id);
          const latest = sectionLatest(section.id, history, level.id);
          const stats = best
            ? `שיא ${best.percent}%${latest ? ` · אחרון ${latest.percent}%` : ""}`
            : "עדיין בלי תרגול";
          return `
            <button type="button" class="level-pick" data-level="${level.id}">
              ${levelBarsHtml(level.bars, level.title)}
              <strong>${level.title}</strong>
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

function showExamIntro() {
  setTimeTrack(false);
  setTopSide(`<span class="badge">מבחן מלא</span>`);
  app.innerHTML = `
    <section class="panel gate">
      <p class="kicker">סימולציה</p>
      <h2>מבחן מלא ברצף</h2>
      <p class="lead">כל הקטגוריות ברצף. בסוף יופיע סיכום.</p>
      <ul class="exam-list">
        ${SECTIONS.map((section, index) => `
          <li><strong>${index + 1}. ${section.title}</strong> · ${formatMinutesLabel(EXAM_SECONDS[section.id] || DEFAULT_TEST_SECONDS)} · ${DRAW.exam.test} שאלות</li>
        `).join("")}
      </ul>
      <div class="actions" style="justify-content:center">
        <button type="button" class="primary" id="start-exam">התחלת מבחן מלא</button>
        <button type="button" class="ghost" id="back-home">חזרה</button>
      </div>
    </section>
  `;
  document.getElementById("start-exam").addEventListener("click", startExam);
  document.getElementById("back-home").addEventListener("click", showHome);
}

function startExam() {
  state.level = "hard";
  state.exam = {
    level: "hard",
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
      <p class="kicker">מבחן מלא</p>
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
  const exams = history.filter((row) => row.kind === "exam");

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
        <h3>מבחנים מלאים</h3>
        ${exams.length ? renderBarChart(exams.slice(-8).map((row) => ({
          label: formatShortDate(row.at),
          value: row.percent,
          empty: false,
        })), "ציוני מבחן מלא") : `<div class="chart-empty">עדיין אין מבחן מלא בפרופיל הזה.</div>`}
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

function renderNabiyaManual() {
  return `
    <article class="manual">
      <header class="manual-head">
        <h2>מפרט תפעול — מערכת השקייה</h2>
        <p>תחנת מינון והשקיה אוטומטית לשתילים בחממה. אין צורך בידע מוקדם; כל הכללים מופיעים כאן.</p>
      </header>

      <figure class="manual-figure">
        <svg viewBox="0 0 520 210" role="img" aria-label="תרשים מערכת השקייה">
          <rect x="16" y="30" width="90" height="150" rx="12" fill="#eaf1f7" stroke="#1f4e79" stroke-width="2"/>
          <text x="61" y="70" text-anchor="middle" font-size="13" font-weight="700" fill="#1f4e79">צינורות</text>
          <text x="61" y="98" text-anchor="middle" font-size="12" fill="#172033">מים</text>
          <text x="61" y="122" text-anchor="middle" font-size="12" fill="#172033">דשן</text>
          <text x="61" y="146" text-anchor="middle" font-size="12" fill="#172033">מגן</text>

          <path d="M106 70 H150" stroke="#1f4e79" stroke-width="3"/>
          <path d="M106 105 H150" stroke="#1f4e79" stroke-width="3"/>
          <path d="M106 140 H150" stroke="#1f4e79" stroke-width="3"/>

          <rect x="150" y="55" width="120" height="100" rx="12" fill="#fff" stroke="#1f4e79" stroke-width="2"/>
          <text x="210" y="100" text-anchor="middle" font-size="14" font-weight="700" fill="#1c2430">מעבד</text>
          <text x="210" y="122" text-anchor="middle" font-size="12" fill="#667085">מינון</text>

          <path d="M270 105 H318" stroke="#1f4e79" stroke-width="3"/>

          <rect x="318" y="40" width="110" height="130" rx="12" fill="#f5f8fb" stroke="#1f4e79" stroke-width="2"/>
          <text x="373" y="70" text-anchor="middle" font-size="13" font-weight="700" fill="#1f4e79">משטח</text>
          <text x="373" y="94" text-anchor="middle" font-size="12" fill="#1c2430">שתילה</text>
          <text x="373" y="118" text-anchor="middle" font-size="12" fill="#667085">4×6</text>
          <text x="373" y="140" text-anchor="middle" font-size="12" fill="#667085">= 24</text>

          <rect x="450" y="70" width="54" height="70" rx="10" fill="#eaf1f7" stroke="#1f4e79" stroke-width="2"/>
          <text x="477" y="100" text-anchor="middle" font-size="11" font-weight="700" fill="#1f4e79">לוח</text>
          <text x="477" y="118" text-anchor="middle" font-size="11" fill="#1c2430">חיווי</text>
          <path d="M428 105 H450" stroke="#1f4e79" stroke-width="2"/>
        </svg>
        <figcaption>תרשים זרימה: צינורות → מעבד מינון → משטח שתילה + לוח חיווי</figcaption>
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
    <section class="panel">
      <div class="meta-row">
        <p class="kicker">${section.title}</p>
        <span class="badge badge-level">${levelBadge()} · דוגמה ${state.exampleIndex + 1}/${examples.length}</span>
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

      const feedback = document.getElementById("feedback");
      feedback.className = `feedback ${correct ? "ok" : "bad"}`;
      feedback.textContent = correct
        ? `נכון. ${question.explain || ""}`
        : `לא מדויק. התשובה היא ${displayAnswer(question)}. ${question.explain || ""}`;

      document.getElementById("example-next").hidden = false;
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
    <span>${currentSection().title}${examLabel}</span>
    <span class="timer ${cls}" id="timer-chip">${minutes}:${seconds}</span>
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
      <p class="progress">${section.instruction}</p>
      ${manualToggleHtml()}
      ${renderBody(section.id, question, selected)}
      <div class="nav-row">
        <button type="button" class="ghost" id="prev-btn" ${state.testIndex === 0 ? "disabled" : ""}>הקודמת</button>
        <button type="button" class="ghost" id="next-btn" ${state.testIndex === questions.length - 1 ? "disabled" : ""}>הבאה</button>
      </div>
      <div class="actions">
        <button type="button" class="primary" id="finish-btn">סיום מוקדם</button>
        <button type="button" class="ghost" id="back-home">יציאה לחלקים</button>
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
          <div>${question.explain || ""}</div>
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
  if (sectionId === "numbers") return `<div dir="ltr">${question.seq.join(", ")} → ?</div>`;
  if (sectionId === "shapes") return `<div>סדרת צורות</div>`;
  if (sectionId === "boxes") return `<div>מבנה תיבות עם X</div>`;
  if (sectionId === "nabiya") return `<div>${question.prompt}</div>`;
  return `<div>הסקה מתרשים</div>`;
}

function formatChoice(sectionId, question, selected) {
  if (sectionId === "shapes") return `אפשרות ${Number(selected) + 1}`;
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
    return `
      <div class="sequence">
        ${question.seq.map((num) => `<span class="seq-item">${num}</span>`).join("")}
        <span class="seq-item">?</span>
      </div>
      ${choiceList(question.choices, selected)}
    `;
  }

  if (sectionId === "shapes") {
    return `
      <div class="shapes sequence">
        ${question.sequence.map((shape) => `<div class="shape-frame">${shapeSvg(shape)}</div>`).join("")}
        <span class="seq-item">?</span>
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
      ${renderCubes(question)}
      <p class="prompt">בכמה תיבות התיבה המסומנת ב־X נוגעת?</p>
      ${choiceList(["0", "1", "2", "3", "4", "5"], selected)}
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
    ${choiceList(question.choices, selected)}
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
  if (state.sectionId === "shapes") return `אפשרות ${question.answer + 1}`;
  if (state.sectionId === "boxes") return String(faceTouches(question.cubes, question.target));
  return question.answer;
}

function faceTouches(cubes, target) {
  const set = new Set(cubes.map((cube) => cube.join(",")));
  const [x, y, z] = target;
  return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
    .filter(([dx, dy, dz]) => set.has(`${x + dx},${y + dy},${z + dz}`)).length;
}

function projectPoint(x, y, z, size) {
  return [(x - y) * size, (x + y) * size * 0.5 - z * size];
}

function renderCubes(question) {
  const size = 22;
  const targetKey = question.target.join(",");
  const cubes = question.cubes.slice().sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
  const points = [];
  const occupied = new Set(question.cubes.map((cube) => cube.join(",")));

  const faces = cubes.map((cube) => {
    const [x, y, z] = cube;
    const marked = cube.join(",") === targetKey;
    const topOpen = !occupied.has(`${x},${y},${z + 1}`);
    const rightOpen = !occupied.has(`${x + 1},${y},${z}`);
    const top = [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]];
    const right = [[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]];
    const left = [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]];
    [top, right, left].forEach((face) => face.forEach((point) => points.push(projectPoint(point[0], point[1], point[2], size))));
    return { top, right, left, marked, topOpen, rightOpen };
  });

  const xs = points.map((point) => point[0]);
  const ys = points.map((point) => point[1]);
  const minX = Math.min(...xs) - 16;
  const minY = Math.min(...ys) - 16;
  const width = Math.max(...xs) - minX + 16;
  const height = Math.max(...ys) - minY + 16;

  const polygons = faces.map((face) => {
    const colors = face.marked
      ? { top: "#f0b089", left: "#d4845a", right: "#c45c26" }
      : { top: "#e7eef5", left: "#9bb4c9", right: "#6f8eaa" };
    const labelFace = face.topOpen ? face.top : (face.rightOpen ? face.right : face.left);
    const labelCenter = labelFace.reduce((sum, point) => {
      const projected = projectPoint(point[0], point[1], point[2], size);
      return [sum[0] + projected[0] / 4, sum[1] + projected[1] / 4];
    }, [0, 0]);
    return `
      ${polygon(face.left, size, colors.left)}
      ${polygon(face.right, size, colors.right)}
      ${polygon(face.top, size, colors.top)}
      ${face.marked ? `<text x="${labelCenter[0]}" y="${labelCenter[1] + 5}" text-anchor="middle" font-size="18" font-weight="700" fill="#1d2430">X</text>` : ""}
    `;
  }).join("");

  return `<svg class="cubes" viewBox="${minX} ${minY} ${width} ${height}" role="img" aria-label="מבנה תיבות תלת־ממדי">${polygons}</svg>`;
}

function polygon(face, size, fill) {
  const points = face.map((point) => projectPoint(point[0], point[1], point[2], size).join(",")).join(" ");
  return `<polygon points="${points}" fill="${fill}" stroke="#1d2430" stroke-width="1.4" stroke-linejoin="round"/>`;
}

function renderPrompt(parts) {
  return parts.map((part) => {
    if (part.token) return tokenSvg(part.token);
    return `<span>${part.text}</span>`;
  }).join('<span class="flow-arrow">→</span>');
}

function diagramDefs(suffix) {
  return `
    <defs>
      <marker id="ab-${suffix}" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#1f4e79"/></marker>
      <marker id="ao-${suffix}" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#c45c26"/></marker>
    </defs>
  `;
}

function boxText(x, y, w, h, text) {
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fff" stroke="#1f4e79" stroke-width="2"/>
    <text x="${x + w / 2}" y="${y + h / 2 + 6}" text-anchor="middle" font-size="16" font-weight="700" fill="#1c2430" font-family="IBM Plex Mono, monospace">${text}</text>
  `;
}

function renderDiagram(kind) {
  if (kind === "simple") {
    return `
      <div class="diagram" aria-label="תרשים זרימה">
        <svg class="diagram-svg" viewBox="0 0 460 230" role="img">
          ${diagramDefs("s")}
          ${boxText(20, 28, 90, 44, "KLMN")}
          <path d="M118 50 H148" stroke="#1f4e79" stroke-width="3" marker-end="url(#ab-s)"/>
          <circle cx="174" cy="50" r="18" fill="#1f4e79"/>
          <path d="M200 50 H230" stroke="#1f4e79" stroke-width="3" marker-end="url(#ab-s)"/>
          <rect x="238" y="34" width="32" height="32" fill="#1f4e79"/>
          <path d="M278 50 H308" stroke="#1f4e79" stroke-width="3" marker-end="url(#ab-s)"/>
          ${boxText(316, 28, 80, 44, "NML")}

          <path d="M174 74 V104" stroke="#1f4e79" stroke-width="3" marker-end="url(#ab-s)"/>
          <circle cx="174" cy="130" r="18" fill="#1f4e79"/>
          <path d="M174 154 V182" stroke="#1f4e79" stroke-width="3" marker-end="url(#ab-s)"/>
          ${boxText(134, 186, 80, 44, "LMN")}
        </svg>
      </div>
    `;
  }

  if (kind === "branch") {
    return `
      <div class="diagram" aria-label="תרשים זרימה מסועף">
        <svg class="diagram-svg" viewBox="0 0 540 310" role="img">
          ${diagramDefs("b")}
          ${boxText(120, 8, 90, 40, "WXYZ")}
          ${boxText(320, 8, 70, 40, "BCD")}
          <path d="M165 52 V100" stroke="#c45c26" stroke-width="3" marker-end="url(#ao-b)"/>
          <path d="M355 52 V100" stroke="#c45c26" stroke-width="3" marker-end="url(#ao-b)"/>

          ${boxText(12, 112, 90, 40, "MNOP")}
          <path d="M110 132 H140" stroke="#1f4e79" stroke-width="3" marker-end="url(#ab-b)"/>
          <rect x="148" y="116" width="32" height="32" fill="#1f4e79"/>
          <path d="M188 132 H218" stroke="#1f4e79" stroke-width="3" marker-end="url(#ab-b)"/>
          <circle cx="242" cy="132" r="16" fill="#1f4e79"/>
          <path d="M266 132 H296" stroke="#1f4e79" stroke-width="3" marker-end="url(#ab-b)"/>
          ${boxText(304, 112, 80, 40, "OPM")}

          <path d="M164 152 V176" stroke="#1f4e79" stroke-width="2.5"/>
          <path d="M242 152 V176" stroke="#1f4e79" stroke-width="2.5"/>
          <polygon points="164,184 180,200 164,216 148,200" fill="#1f4e79"/>
          <polygon points="242,184 260,216 224,216" fill="#1f4e79"/>

          <path d="M164 220 V252" stroke="#c45c26" stroke-width="3" marker-end="url(#ao-b)"/>
          <path d="M242 220 V252" stroke="#c45c26" stroke-width="3" marker-end="url(#ao-b)"/>
          ${boxText(122, 258, 90, 40, "XYZWW")}
          ${boxText(214, 258, 60, 40, "DC")}
        </svg>
      </div>
    `;
  }

  return `
    <div class="diagram" aria-label="תרשים זרימה">
      <svg class="diagram-svg" viewBox="0 0 460 240" role="img">
        ${diagramDefs("u")}
        ${boxText(20, 30, 90, 44, "KLMN")}
        <path d="M118 52 H150" stroke="#1f4e79" stroke-width="3" marker-end="url(#ab-u)"/>
        <circle cx="176" cy="52" r="18" fill="#1f4e79"/>
        <path d="M202 52 H234" stroke="#1f4e79" stroke-width="3" marker-end="url(#ab-u)"/>
        ${boxText(242, 30, 90, 44, "NLMK")}

        ${boxText(360, 186, 70, 40, "XY")}
        <path d="M395 182 V150" stroke="#c45c26" stroke-width="3" marker-end="url(#ao-u)"/>
        <polygon points="395,126 413,150 377,150" fill="#1f4e79"/>
        <path d="M395 122 V90" stroke="#c45c26" stroke-width="3" marker-end="url(#ao-u)"/>
        ${boxText(360, 36, 70, 40, "YX")}
      </svg>
    </div>
  `;
}

function tokenSvg(token) {
  const fill = "#1f4e79";
  if (token === "circle") return `<svg class="token" viewBox="0 0 36 36"><circle cx="18" cy="18" r="13" fill="${fill}"/></svg>`;
  if (token === "square") return `<svg class="token" viewBox="0 0 36 36"><rect x="7" y="7" width="22" height="22" fill="${fill}"/></svg>`;
  if (token === "triangle") return `<svg class="token" viewBox="0 0 36 36"><polygon points="18,5 31,30 5,30" fill="${fill}"/></svg>`;
  return `<svg class="token" viewBox="0 0 36 36"><polygon points="18,4 32,18 18,32 4,18" fill="${fill}"/></svg>`;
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
