// The admin area. Every number and action comes from /api/admin (server/admin.js), which checks the role on each request.
// The address after # says which screen is open: #/overview, #/visits, #/users, #/users/<id>, #/payments, #/topics, #/messages.
(() => {
  const main = document.getElementById("main");
  const toastBox = document.getElementById("toast");
  const dialog = document.getElementById("confirm");
  const openCount = document.getElementById("open-count");
  const DAY_MS = 24 * 3600 * 1000;

  // What was chosen in each list stays while moving between screens.
  const usersView = { q: "", filter: "all", sort: "new", page: 1 };
  const messagesView = { filter: "open", page: 1 };
  const paymentsView = { list: "paid", q: "" };
  let topicsRange = "30";
  let visitsRange = "30";
  let visit = 0;

  /* ---------- small helpers ---------- */

  // Names, emails and messages are written by visitors: everything goes through here before it becomes HTML.
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  const number = (value) => Number(value || 0).toLocaleString("he-IL");
  const percent = (value) => (value === null || value === undefined ? "-" : `${value}%`);
  const clock = (seconds) => {
    if (seconds === null || seconds === undefined) return "-";
    const total = Math.round(seconds);
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
  };
  const count = (value, one, many) => (value === 1 ? one : `${number(value)} ${many}`);

  function dayLabel(value) {
    if (!value) return "-";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";
    const start = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const ago = Math.round((start(new Date()) - start(date)) / DAY_MS);
    if (ago === 0) return "היום";
    if (ago === 1) return "אתמול";
    const year = date.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" };
    return date.toLocaleDateString("he-IL", { day: "numeric", month: "short", ...year });
  }
  const longDate = (value) => new Date(value).toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" });
  const daysLeft = (value) => {
    const days = Math.floor((new Date(value) - Date.now()) / DAY_MS);
    if (days < 1) return "זה היום האחרון";
    return days === 1 ? "נשאר יום אחד" : `נשארו ${number(days)} ימים`;
  };
  const timeLabel = (value) => {
    const day = dayLabel(value);
    return day === "-" ? day : `${day}, ${new Date(value).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" })}`;
  };
  // A calendar day from the server (YYYY-MM-DD), not a moment in time.
  const chartDay = (day, month) => new Date(`${day}T12:00:00Z`).toLocaleDateString("he-IL", { day: "numeric", month, timeZone: "UTC" });

  const ERRORS = {
    network: "נראה שאין חיבור לאינטרנט. בדקי את הרשת ונסי שוב.",
    user_not_found: "החשבון הזה כבר לא קיים.",
    message_not_found: "הפנייה הזו כבר נמחקה.",
    admin_protected: "זה חשבון של מנהלת, ואי אפשר לעשות לו את זה מכאן.",
    already_verified: "המייל הזה כבר מאומת.",
    user_blocked: "החשבון חסום. קודם צריך לבטל את החסימה.",
    subscription_changed: "המנוי כבר עודכן הרגע. רענני את העמוד כדי לראות את המצב הנוכחי.",
    mail_failed: "המייל לא יצא. שווה לבדוק את הגדרות המייל של האתר ולנסות שוב.",
  };
  const errorText = (error) => ERRORS[error.code] || "משהו השתבש בדרך. נסי שוב בעוד רגע.";

  async function api(path, { method = "GET", body } = {}) {
    let response;
    try {
      response = await fetch(`/api/admin${path}`, {
        method,
        credentials: "same-origin",
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw Object.assign(new Error("network"), { code: "network" });
    }
    const data = await response.json().catch(() => ({}));
    if (response.ok) return data;
    // Signed out, or no longer an admin: back to the site.
    if (data.error === "not_signed_in" || data.error === "not_admin") window.location.replace("/");
    throw Object.assign(new Error(data.error), { code: data.error || "server" });
  }

  let toastTimer = null;
  function toast(text, bad = false) {
    clearTimeout(toastTimer);
    toastBox.textContent = text;
    toastBox.className = `toast show${bad ? " bad" : ""}`;
    toastTimer = setTimeout(() => { toastBox.className = "toast"; }, 4500);
  }

  // Resolves to true only when the action button itself was pressed.
  function ask({ title, text, action, good = false }) {
    document.getElementById("confirm-title").textContent = title;
    document.getElementById("confirm-text").textContent = text;
    const yes = document.getElementById("confirm-yes");
    yes.textContent = action;
    yes.className = good ? "primary" : "danger-fill";
    return new Promise((resolve) => {
      let sure = false;
      yes.onclick = () => { sure = true; dialog.close(); };
      dialog.onclose = () => resolve(sure);
      dialog.showModal();
      document.getElementById("confirm-no").focus();
    });
  }
  document.getElementById("confirm-no").addEventListener("click", () => dialog.close());

  function setOpenCount(value) {
    openCount.hidden = !value;
    openCount.textContent = value > 99 ? "99+" : value;
    openCount.setAttribute("aria-label", `${value} פתוחות`);
  }

  /* ---------- shared pieces ---------- */

  const tag = (kind, text) => `<span class="tag ${kind}">${text}</span>`;
  function userTags(user) {
    const tags = [];
    if (user.admin) tags.push(tag("admin", "מנהלת"));
    if (user.blocked) tags.push(tag("blocked", "חסומה"));
    else if (!user.verified) tags.push(tag("waiting", "ממתינה לאימות"));
    else tags.push(tag("ok", "מאומתת"));
    if (user.subscribed) tags.push(tag("subscribed", "מנויה"));
    else if (user.subscriptionRequestedAt) tags.push(tag("requested", "ביקשה מנוי"));
    if (user.devicesRequestedAt) tags.push(tag("requested", "ביקשה איפוס מכשירים"));
    return `<span class="tags">${tags.join("")}</span>`;
  }
  const meter = (value) => `<span class="meter" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, value || 0))}%"></i></span>`;
  const segmented = (label, options, active) => `
    <div class="seg" role="group" aria-label="${label}">
      ${options.map(([id, text]) => `<button type="button" data-pick="${id}" class="${id === active ? "active" : ""}" aria-pressed="${id === active}">${text}</button>`).join("")}
    </div>`;
  const emptyNote = (text) => `<p class="empty">${text}</p>`;

  function pagerHtml({ total, page, pageSize }) {
    if (total <= pageSize) return "";
    const from = (page - 1) * pageSize + 1;
    return `
      <div class="pager">
        <span>${number(from)}-${number(Math.min(total, page * pageSize))} מתוך ${number(total)}</span>
        <button type="button" class="ghost small" data-page="${page - 1}" ${page === 1 ? "disabled" : ""}>הקודמות</button>
        <button type="button" class="ghost small" data-page="${page + 1}" ${page * pageSize >= total ? "disabled" : ""}>הבאות</button>
      </div>`;
  }
  function bindPager(root, view, reload) {
    root.querySelectorAll("[data-page]").forEach((button) => button.addEventListener("click", () => {
      view.page = Number(button.dataset.page);
      reload();
      window.scrollTo(0, 0);
    }));
  }

  function messageCard(message, { who = true } = {}) {
    const subject = encodeURIComponent("תשובה לפנייה שלך · TestTay");
    const name = message.name || "בלי שם";
    return `
      <article class="card message" data-message="${esc(message.id)}">
        <header>
          ${who ? `<div class="who">
            ${message.userId ? `<a href="#/users/${esc(message.userId)}">${esc(name)}</a>` : `<strong>${esc(name)}</strong>`}
            <small><bdi>${message.email ? esc(message.email) : "לא השאירה מייל"}</bdi></small>
          </div>` : ""}
          <span class="when">${message.subscription ? `${tag("requested", "בקשת מנוי")} ` : ""}${message.devices ? `${tag("requested", "בקשת איפוס מכשירים")} ` : ""}${timeLabel(message.createdAt)}${message.handled ? " · טופלה" : ""}</span>
        </header>
        <p class="message-text">${message.phone ? `טלפון: <a href="tel:${esc(message.phone.replace(/[^\d+]/g, ""))}"><bdi dir="ltr">${esc(message.phone)}</bdi></a>\n` : ""}${esc(message.message || (message.phone ? "" : "בלי טלפון ובלי הודעה. אפשר לחזור אליה במייל."))}</p>
        <div class="row-actions">
          ${who && message.subscription && message.userId && !message.handled ? `<a class="primary small" href="#/users/${esc(message.userId)}">לפתיחת המנוי</a>` : ""}
          ${who && message.devices && message.userId && !message.handled ? `<a class="primary small" href="#/users/${esc(message.userId)}">לאיפוס המכשירים</a>` : ""}
          ${message.email && !message.handled ? `<a class="${message.subscription || message.devices ? "ghost" : "primary"} small" href="mailto:${esc(encodeURIComponent(message.email).replace("%40", "@"))}?subject=${subject}">מענה במייל</a>` : ""}
          <button type="button" class="ghost small" data-handled="${!message.handled}">${message.handled ? "החזרה לפתוחות" : "סימון כטופלה"}</button>
          <button type="button" class="danger small" data-remove>מחיקה</button>
        </div>
      </article>`;
  }

  function bindMessages(root, reload) {
    root.querySelectorAll("[data-message]").forEach((item) => {
      const path = `/messages/${item.dataset.message}`;
      const handled = item.querySelector("[data-handled]");
      handled.addEventListener("click", () => run(handled, async () => {
        const done = handled.dataset.handled === "true";
        await api(path, { method: "POST", body: { handled: done } });
        toast(done ? "סומנה כטופלה." : "הפנייה חזרה לפתוחות.");
        await reload();
      }));
      const remove = item.querySelector("[data-remove]");
      remove.addEventListener("click", async () => {
        if (!await ask({ title: "למחוק את הפנייה?", text: "היא תימחק לגמרי, ואי אפשר לבטל את זה אחר כך.", action: "מחיקת הפנייה" })) return;
        run(remove, async () => {
          await api(path, { method: "DELETE" });
          toast("הפנייה נמחקה.");
          await reload();
        });
      });
    });
  }

  // Runs an action once at a time, and says what went wrong if it did.
  async function run(button, action) {
    button.disabled = true;
    try {
      await action();
    } catch (error) {
      toast(errorText(error), true);
    }
    button.disabled = false;
  }

  /* ---------- overview ---------- */

  function chartStep(max) {
    for (let unit = 1; ; unit *= 10) {
      for (const step of [1, 2, 5]) if (step * unit * 2 >= max) return step * unit;
    }
  }

  // What a chart counts: the main number of each day, the second one, and their words.
  const ROUNDS_CHART = { main: "rounds", second: "users", one: "סבב אחד", many: "סבבים", secondOne: "מתרגלת אחת", secondMany: "מתרגלות", empty: "עוד לא היו סבבים ב־30 הימים האחרונים." };
  const VISITS_CHART = { main: "visits", second: "people", one: "כניסה אחת", many: "כניסות", secondOne: "אדם חדש אחד", secondMany: "אנשים חדשים", empty: "עוד לא היו כניסות בימים האלה." };

  function chartHtml(days, unit = ROUNDS_CHART) {
    const max = Math.max(...days.map((day) => day[unit.main]));
    if (!max) return emptyNote(unit.empty);
    const step = chartStep(max);
    const top = step * 2;
    const last = days.length - 1;
    return `
      <div class="bars" dir="ltr" aria-hidden="true">
        ${[0, step, top].map((value) => `<span class="grid-line" style="bottom:${(value / top) * 100}%"><b>${number(value)}</b></span>`).join("")}
        <div class="columns">
          ${days.map((day, index) => `<span class="column" data-index="${index}"><i style="height:${(day[unit.main] / top) * 100}%"></i></span>`).join("")}
        </div>
        <span class="chart-tip" dir="rtl" hidden></span>
      </div>
      <div class="bar-dates" dir="ltr" aria-hidden="true">
        ${[0, Math.floor(last / 2), last].map((index) => `<span>${chartDay(days[index].day, "short")}</span>`).join("")}
      </div>
      <details class="chart-table">
        <summary>להציג כטבלה</summary>
        <div class="scroll"><table>
          <thead><tr><th scope="col">יום</th><th scope="col">${unit.many}</th><th scope="col">${unit.secondMany}</th></tr></thead>
          <tbody>${days.slice().reverse().map((day) => `<tr><td>${chartDay(day.day, "long")}</td><td class="mono">${number(day[unit.main])}</td><td class="mono">${number(day[unit.second])}</td></tr>`).join("")}</tbody>
        </table></div>
      </details>`;
  }

  function bindChart(days, unit = ROUNDS_CHART) {
    const bars = main.querySelector(".bars");
    if (!bars) return;
    const tip = bars.querySelector(".chart-tip");
    const columns = [...bars.querySelectorAll(".column")];
    const hide = () => {
      tip.hidden = true;
      columns.forEach((column) => column.classList.remove("on"));
    };
    const show = (event) => {
      const column = event.target.closest(".column");
      if (!column) return;
      hide();
      const day = days[Number(column.dataset.index)];
      column.classList.add("on");
      tip.innerHTML = `<b>${count(day[unit.main], unit.one, unit.many)}</b>${day[unit.main] ? ` · ${count(day[unit.second], unit.secondOne, unit.secondMany)}` : ""}<br>${chartDay(day.day, "long")}`;
      tip.hidden = false;
      const box = bars.getBoundingClientRect();
      const spot = column.getBoundingClientRect();
      const left = spot.left + spot.width / 2 - box.left - tip.offsetWidth / 2;
      tip.style.left = `${Math.max(0, Math.min(box.width - tip.offsetWidth, left))}px`;
    };
    bars.addEventListener("pointerover", show);
    bars.addEventListener("pointerdown", show);
    bars.addEventListener("pointerleave", hide);
  }

  async function showOverview(still) {
    const data = await api("/overview");
    if (!still()) return;
    setOpenCount(data.messages.open);
    const tiles = [
      ["משתמשות", number(data.users.total), data.users.joined ? `${count(data.users.joined, "אחת הצטרפה", "הצטרפו")} השבוע` : "אף אחת לא הצטרפה השבוע", "#/users"],
      ["תרגלו השבוע", number(data.week.users), `מתוך ${number(data.users.total)}`, ""],
      ["סבבים השבוע", number(data.week.rounds), data.week.average === null ? "עוד אין ציונים השבוע" : `ציון ממוצע ${data.week.average}%`, "#/topics"],
      ["מבחן לדוגמה", number(data.demo.month.finished), `סיימו ב־30 יום · התחילו ${number(data.demo.month.started)} · ${number(data.demo.all.people)} אנשים מאז ומעולם`, ""],
      ["פניות פתוחות", number(data.messages.open), data.messages.last ? `האחרונה: ${timeLabel(data.messages.last)}` : "הכול טופל", "#/messages"],
    ];
    main.innerHTML = `
      <div class="head"><div><h1>מבט כללי</h1><p class="muted">מה קורה באתר, במבט אחד.</p></div></div>
      <div class="tiles">
        ${tiles.map(([label, value, note, href]) => `
          <${href ? `a href="${href}"` : "div"} class="card tile">
            <span>${label}</span><strong>${value}</strong><small>${note}</small>
          </${href ? "a" : "div"}>`).join("")}
      </div>
      <section class="card">
        <h2>סבבים ביום <small>30 הימים האחרונים</small></h2>
        ${chartHtml(data.days)}
      </section>
      <div class="two">
        <section class="card">
          <h2>הנושאים שהכי קשה בהם <small>30 הימים האחרונים</small></h2>
          ${data.hardTopics.length ? `<ul class="plain">
            ${data.hardTopics.map((topic) => `
              <li class="score-row"><span>${esc(topic.title)}<small>${count(topic.rounds, "סבב אחד", "סבבים")}</small></span>${meter(topic.average)}<b class="mono">${percent(topic.average)}</b></li>`).join("")}
          </ul>` : emptyNote("ברגע שיהיו סבבים, הנושאים יופיעו כאן.")}
        </section>
        <section class="card">
          <h2>הצטרפו לאחרונה</h2>
          ${data.recentUsers.length ? `<ul class="plain">
            ${data.recentUsers.map((user) => `
              <li class="join-row"><a href="#/users/${esc(user.id)}">${esc(user.name)}</a>${userTags(user)}<span class="when">${dayLabel(user.createdAt)}</span></li>`).join("")}
          </ul>` : emptyNote("עוד לא נרשמה אף אחת.")}
        </section>
      </div>`;
    bindChart(data.days);
  }

  /* ---------- visits ---------- */

  const SOURCE_NAMES = {
    direct: "ישירות", google: "גוגל", bing: "Bing", instagram: "אינסטגרם", facebook: "פייסבוק",
    whatsapp: "וואטסאפ", tiktok: "טיקטוק", linkedin: "לינקדאין", youtube: "יוטיוב", telegram: "טלגרם", x: "X (טוויטר)", chatgpt: "ChatGPT",
  };
  const DEVICE_NAMES = { mobile: "טלפון", desktop: "מחשב", tablet: "טאבלט" };
  const sourceName = (key) => SOURCE_NAMES[key] || key.replace(/_/g, ".");

  // One list of the visits screen: a name, a bar for its share, and the number.
  function shareList(rows, total, name, limit = 10) {
    if (!rows.length) return emptyNote("עוד אין כניסות בימים האלה.");
    const shown = rows.slice(0, limit);
    const rest = rows.slice(limit).reduce((sum, row) => sum + row.visits, 0);
    if (rest) shown.push({ key: "", visits: rest, label: "שאר המקורות" });
    return `<ul class="plain">
      ${shown.map((row) => `
        <li class="score-row"><span><bdi>${esc(row.label || name(row.key))}</bdi></span>${meter((row.visits / total) * 100)}<b class="mono">${number(row.visits)}</b></li>`).join("")}
    </ul>`;
  }

  async function showVisits(still) {
    const data = await api(`/visits?range=${visitsRange}`);
    if (!still()) return;
    const span = { 7: "7 הימים האחרונים", 30: "30 הימים האחרונים", 90: "90 הימים האחרונים" }[visitsRange];
    const tiles = [
      ["כניסות", number(data.visits), span],
      ["אנשים חדשים", number(data.people), "דפדפנים שנכנסו בפעם הראשונה"],
      ["ממוצע ליום", number(Math.round(data.visits / data.days.length)), "כניסות"],
    ];
    main.innerHTML = `
      <div class="head">
        <div><h1>כניסות</h1><p class="muted">כמה נכנסו לאתר ומאיפה. כניסה היא ביקור אחד, גם אם עברו בו בין כמה עמודים.</p></div>
        ${segmented("טווח הזמן", [["7", "7 ימים"], ["30", "30 ימים"], ["90", "90 ימים"]], visitsRange)}
      </div>
      <div class="tiles">
        ${tiles.map(([label, value, note]) => `<div class="card tile"><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`).join("")}
      </div>
      <section class="card">
        <h2>כניסות ביום <small>${span}</small></h2>
        ${chartHtml(data.days, VISITS_CHART)}
      </section>
      <div class="two">
        <section class="card">
          <h2>מאיפה הגיעו</h2>
          ${shareList(data.sources, data.visits, sourceName)}
          <p class="muted small-note">וואטסאפ ואינסטגרם לא תמיד מוסרים מאיפה הגיעו, ואז הכניסה נספרת כ„ישירות” (כמו מי שמקלידה את הכתובת בעצמה). כדי לדעת בדיוק, אפשר לשתף קישור עם תוספת בסופו, למשל <code dir="ltr">testay.onrender.com/?utm_source=instagram</code>.</p>
        </section>
        <section class="card">
          <h2>מאיזה מכשיר</h2>
          ${shareList(data.devices, data.visits, (key) => DEVICE_NAMES[key] || key)}
        </section>
      </div>`;
    bindChart(data.days, VISITS_CHART);
    bindSegmented(main, (range) => {
      visitsRange = range;
      showVisits(still).catch((error) => toast(errorText(error), true));
    });
  }

  /* ---------- users ---------- */

  const USER_FILTERS = [["all", "הכול"], ["subscribed", "מנויות"], ["verified", "מאומתות"], ["waiting", "ממתינות"], ["blocked", "חסומות"]];
  const USER_SORTS = [["new", "החדשות קודם"], ["active", "תרגלו לאחרונה"], ["rounds", "הכי הרבה סבבים"], ["name", "לפי שם"]];

  async function showUsers(still) {
    main.innerHTML = `
      <div class="head"><div><h1>משתמשות</h1><p class="muted" id="users-total" role="status">&nbsp;</p></div></div>
      <div class="filters">
        <input type="search" id="user-search" placeholder="חיפוש לפי שם או מייל" aria-label="חיפוש לפי שם או מייל" value="${esc(usersView.q)}" maxlength="100" />
        ${segmented("סינון לפי מצב", USER_FILTERS, usersView.filter)}
        <select id="user-sort" aria-label="סדר הרשימה">
          ${USER_SORTS.map(([id, text]) => `<option value="${id}" ${id === usersView.sort ? "selected" : ""}>${text}</option>`).join("")}
        </select>
      </div>
      <div id="users-list"></div>`;
    const list = document.getElementById("users-list");
    let request = 0;

    async function load() {
      const mine = ++request;
      const data = await api(`/users?${new URLSearchParams(usersView)}`);
      if (!still() || mine !== request) return;
      // The last account on a page was deleted: step back to a page that exists.
      if (!data.rows.length && data.total && usersView.page > 1) {
        usersView.page = Math.ceil(data.total / data.pageSize);
        await load();
        return;
      }
      const filtered = usersView.q || usersView.filter !== "all";
      document.getElementById("users-total").textContent = `${count(data.total, "חשבון אחד", "חשבונות")}${filtered ? " בחיפוש הזה" : ""}`;
      list.innerHTML = data.rows.length ? `
        <div class="card table-card"><table class="stack">
          <thead><tr><th scope="col">משתמשת</th><th scope="col">מצב</th><th scope="col">גיל</th><th scope="col">הצטרפה</th><th scope="col">תרגול אחרון</th><th scope="col">סבבים</th><th scope="col">ממוצע</th></tr></thead>
          <tbody>${data.rows.map((user) => `
            <tr>
              <td class="who"><a href="#/users/${esc(user.id)}">${esc(user.name || user.email)}</a><small><bdi>${esc(user.email)}</bdi></small></td>
              <td>${userTags(user)}</td>
              <td data-label="גיל" class="mono">${user.age || "-"}</td>
              <td data-label="הצטרפה">${dayLabel(user.createdAt)}</td>
              <td data-label="תרגול אחרון">${dayLabel(user.lastRound)}</td>
              <td data-label="סבבים" class="mono">${number(user.rounds)}</td>
              <td data-label="ממוצע" class="mono">${percent(user.average)}</td>
            </tr>`).join("")}</tbody>
        </table></div>
        ${pagerHtml(data)}` : emptyNote(filtered ? "לא מצאנו חשבון כזה. אולי כדאי לנסות רק חלק מהשם?" : "עוד לא נרשמה אף אחת.");
      bindPager(list, usersView, reload);
    }
    const reload = () => load().catch((error) => toast(errorText(error), true));
    const change = (values) => {
      Object.assign(usersView, values, { page: 1 });
      reload();
    };

    let typing = null;
    document.getElementById("user-search").addEventListener("input", (event) => {
      clearTimeout(typing);
      typing = setTimeout(() => change({ q: event.target.value.trim() }), 250);
    });
    document.getElementById("user-sort").addEventListener("change", (event) => change({ sort: event.target.value }));
    bindSegmented(main, (filter) => change({ filter }));
    await load();
  }

  function bindSegmented(root, onPick) {
    const buttons = [...root.querySelectorAll("[data-pick]")];
    buttons.forEach((button) => button.addEventListener("click", () => {
      buttons.forEach((item) => {
        item.classList.toggle("active", item === button);
        item.setAttribute("aria-pressed", String(item === button));
      });
      onPick(button.dataset.pick);
    }));
  }

  /* ---------- one user ---------- */

  function userActions(user) {
    const name = user.name || user.email;
    const post = (path, body) => ({ method: "POST", path, body: body || {} });
    const sent = (text) => (data) => (data.sent ? text : "המייל לא נשלח: עוד אין הגדרות מייל בשרת. התוכן שלו מודפס ביומן השרת.");
    const actions = [];
    if (!user.blocked) {
      const from = user.subscribed ? `90 יום נוספים, אחרי ${longDate(user.subscriptionEndsAt)}` : "90 יום, החל מהיום";
      actions.push({
        label: user.subscribed ? "הארכת המנוי ב־90 יום" : "פתיחת מנוי ל־90 יום",
        style: "primary",
        ...post("/subscription"),
        done: (data) => `המנוי פעיל עד ${longDate(data.endsAt)}. ${data.mailed ? "שלחנו לה מייל." : "המייל אליה לא יצא, כדאי לעדכן אותה."}`,
        ask: { title: `${user.subscribed ? "להאריך" : "לפתוח"} את המנוי של ${name}?`, text: `${from}. כדאי לוודא קודם שהתשלום הגיע.`, action: user.subscribed ? "הארכת המנוי" : "פתיחת המנוי", good: true },
      });
      if (user.subscribed) {
        actions.push({
          label: "סיום המנוי עכשיו",
          style: "danger",
          method: "DELETE",
          path: "/subscription",
          done: "המנוי הסתיים.",
          ask: { title: `לסיים את המנוי של ${name}?`, text: "האתר יינעל בפניה. ההיסטוריה נשמרת, ואפשר לפתוח מנוי חדש בכל רגע.", action: "סיום המנוי" },
        });
      }
    }
    if (!user.verified && !user.blocked) {
      actions.push({ label: "שליחת מייל אימות", ...post("/send-verification"), done: sent("מייל האימות בדרך אליה.") });
      actions.push({
        label: "אימות ידני",
        ...post("/verify"),
        done: "החשבון אומת.",
        ask: { title: `לאמת את המייל של ${name}?`, text: "כדאי לעשות את זה רק אם ברור לך שהכתובת באמת שלה.", action: "אימות החשבון" },
      });
    }
    if (user.password && !user.blocked) {
      actions.push({ label: "שליחת קישור לאיפוס סיסמה", ...post("/send-reset"), done: sent("הקישור לאיפוס הסיסמה בדרך אליה.") });
    }
    if (user.admin) return actions;
    if (user.deviceList.length) {
      actions.push({
        label: "איפוס המכשירים",
        style: user.devicesRequestedAt ? "primary" : "ghost",
        method: "DELETE",
        path: "/devices",
        done: "המכשירים אופסו. אפשר לעדכן אותה שתתחבר שוב.",
        ask: {
          title: `לאפס את המכשירים של ${name}?`,
          text: `שלושת המקומות יתפנו, ויתמלאו שוב לפי הסדר שבו תתחבר מכל מכשיר. כדאי לאפס רק אחרי שהבנת ממנה למה צריך.`,
          action: "איפוס המכשירים",
          good: true,
        },
      });
    }
    if (user.devices) {
      actions.push({
        label: "ניתוק מכל המכשירים",
        ...post("/sign-out"),
        done: "החשבון נותק מכל המכשירים.",
        ask: { title: `לנתק את ${name} מכל המכשירים?`, text: "היא תצטרך להתחבר מחדש. ההיסטוריה שלה נשארת.", action: "ניתוק" },
      });
    }
    if (user.blocked) {
      actions.push({ label: "ביטול החסימה", ...post("/block", { blocked: false }), done: "החסימה בוטלה." });
    } else {
      actions.push({
        label: "חסימת החשבון",
        style: "danger",
        ...post("/block", { blocked: true }),
        done: "החשבון נחסם.",
        ask: { title: `לחסום את ${name}?`, text: "היא תנותק מיד ולא תוכל להיכנס. ההיסטוריה נשמרת, ואפשר לבטל את החסימה בכל רגע.", action: "חסימת החשבון" },
      });
    }
    if (user.rounds) {
      actions.push({
        label: "איפוס ההיסטוריה",
        style: "danger",
        method: "DELETE",
        path: "/history",
        done: "ההיסטוריה נמחקה.",
        ask: { title: `למחוק את היסטוריית התרגול של ${name}?`, text: "כל הסבבים, המבחנים והגרפים שלה יימחקו. אי אפשר לבטל את זה אחר כך.", action: "מחיקת ההיסטוריה" },
      });
    }
    actions.push({
      label: "מחיקת החשבון",
      style: "danger-fill",
      method: "DELETE",
      path: "",
      done: "החשבון נמחק.",
      leave: true,
      ask: { title: `למחוק את החשבון של ${name}?`, text: "יימחקו החשבון וכל היסטוריית התרגול שלה. אי אפשר לבטל את זה אחר כך.", action: "מחיקת החשבון" },
    });
    return actions;
  }

  function subscriptionLine(user) {
    if (user.subscribed) return `<b>מנוי פעיל</b> עד ${longDate(user.subscriptionEndsAt)} · ${daysLeft(user.subscriptionEndsAt)}`;
    const ended = user.subscriptionEndsAt ? `המנוי הסתיים ב־${longDate(user.subscriptionEndsAt)}` : "אין מנוי, והאתר נעול בפניה";
    return user.subscriptionRequestedAt ? `${ended} · <b>ביקשה מנוי</b> ${timeLabel(user.subscriptionRequestedAt)}` : ended;
  }

  async function showUser(still, id) {
    const path = `/users/${encodeURIComponent(id)}`;
    const data = await api(path);
    if (!still()) return;
    const { user } = data;
    const actions = userActions(user);
    const signIn = [user.password && "סיסמה", user.google && "Google"].filter(Boolean).join(" או ");
    const reload = () => showUser(still, id);

    main.innerHTML = `
      <div class="head user-head"><div>
        <a class="back" href="#/users">→ לכל המשתמשות</a>
        <h1>${esc(user.name || user.email)}</h1>
        <p class="user-meta">${userTags(user)} <bdi>${esc(user.email)}</bdi></p>
        <p class="muted">${user.age ? `גיל: ${user.age} · ` : ""}הצטרפה: ${dayLabel(user.createdAt)}${signIn ? ` · נכנסת עם ${signIn}` : ""} · ${user.devices ? `מחוברת ב־${count(user.devices, "מכשיר אחד", "מכשירים")}` : "לא מחוברת כרגע"}</p>
        <p class="user-subscription">${subscriptionLine(user)}</p>
      </div></div>
      <div class="user-cols">
        <div class="user-main">
          <dl class="facts">
            <div><dt>סבבי תרגול</dt><dd class="mono">${number(user.rounds - user.exams)}</dd></div>
            <div><dt>מבחנים מלאים</dt><dd class="mono">${number(user.exams)}</dd></div>
            <div><dt>ציון ממוצע</dt><dd class="mono">${percent(user.average)}</dd></div>
            <div><dt>תרגול אחרון</dt><dd>${dayLabel(user.lastRound)}</dd></div>
          </dl>
          <section class="card">
            <h2>לפי נושא</h2>
            ${data.topics.length ? `<ul class="plain">
              ${data.topics.map((topic) => `<li class="score-row"><span>${esc(topic.title)}<small>${count(topic.rounds, "סבב אחד", "סבבים")}</small></span>${meter(topic.average)}<b class="mono">${percent(topic.average)}</b></li>`).join("")}
            </ul>` : emptyNote("היא עוד לא תרגלה אף נושא.")}
          </section>
          <section class="card">
            <h2>הסבבים האחרונים</h2>
            ${data.recent.length ? `<div class="scroll"><table>
              <thead><tr><th scope="col">מתי</th><th scope="col">מה</th><th scope="col">ציון</th><th scope="col">זמן</th></tr></thead>
              <tbody>${data.recent.map((row) => `
                <tr><td>${timeLabel(row.at)}</td><td>${row.kind === "exam" ? "מבחן מלא" : esc(row.title || "נושא שהוסר מהאתר")}</td><td class="mono">${percent(row.percent)}</td><td class="mono">${clock(row.seconds)}</td></tr>`).join("")}</tbody>
            </table></div>` : emptyNote("עוד אין כאן סבבים.")}
          </section>
          <section class="card">
            <h2>מכשירים (${user.deviceList.length} מתוך ${user.maxDevices})</h2>
            ${user.admin ? emptyNote("לחשבון של מנהלת אין הגבלת מכשירים.") : user.deviceList.length ? `<ul class="plain">
              ${user.deviceList.map((device) => `<li class="device-row"><span>${esc(device.name)}<small>נוסף ${dayLabel(device.firstSeen)} · בשימוש לאחרונה ${dayLabel(device.lastSeen)}</small></span></li>`).join("")}
            </ul>` : emptyNote("עוד לא נרשם אף מכשיר. המכשיר הראשון יירשם בכניסה הבאה שלה.")}
          </section>
          ${data.messages.length ? `<h2 class="sub">הפניות שלה</h2>${data.messages.map((message) => messageCard(message, { who: false })).join("")}` : ""}
        </div>
        <section class="card user-actions">
          <h2>פעולות</h2>
          ${actions.map((action, index) => `<button type="button" class="${action.style || "ghost"}" data-action="${index}">${action.label}</button>`).join("")}
          ${user.admin ? '<p class="muted note">זה חשבון של מנהלת, ולכן אי אפשר לחסום או למחוק אותו מכאן.</p>' : ""}
        </section>
      </div>`;

    main.querySelectorAll("[data-action]").forEach((button) => {
      const action = actions[Number(button.dataset.action)];
      button.addEventListener("click", async () => {
        if (action.ask && !await ask(action.ask)) return;
        run(button, async () => {
          const result = await api(`${path}${action.path}`, { method: action.method, body: action.body });
          toast(typeof action.done === "function" ? action.done(result) : action.done);
          if (action.leave) window.location.hash = "#/users";
          else if (still()) await reload();
          refreshOpenCount().catch(() => {}); // opening a subscription closes its request
        });
      });
    });
    bindMessages(main, async () => {
      await refreshOpenCount();
      if (still()) await reload();
    });
  }

  /* ---------- topics ---------- */

  async function showTopics(still) {
    const { rows } = await api(`/topics?range=${topicsRange}`);
    if (!still()) return;
    main.innerHTML = `
      <div class="head">
        <div><h1>נושאים</h1><p class="muted">הנושאים שהכי קשה בהם מופיעים ראשונים.</p></div>
        ${segmented("טווח הזמן", [["30", "30 ימים"], ["all", "מאז ומתמיד"]], topicsRange)}
      </div>
      <div class="card table-card"><table class="stack topics">
        <thead><tr><th scope="col">נושא</th><th scope="col">ציון ממוצע</th><th scope="col">סבבים</th><th scope="col">מתרגלות</th><th scope="col">זמן ממוצע</th><th scope="col">תרגול אחרון</th></tr></thead>
        <tbody>${rows.map((topic) => `
          <tr>
            <td class="who"><strong>${esc(topic.title)}</strong></td>
            <td class="score"><b class="mono">${percent(topic.average)}</b>${meter(topic.average)}</td>
            <td data-label="סבבים" class="mono">${number(topic.rounds)}</td>
            <td data-label="מתרגלות" class="mono">${number(topic.users)}</td>
            <td data-label="זמן ממוצע" class="mono">${clock(topic.seconds)}</td>
            <td data-label="תרגול אחרון">${dayLabel(topic.lastRound)}</td>
          </tr>`).join("")}</tbody>
      </table></div>`;
    bindSegmented(main, (range) => {
      topicsRange = range;
      showTopics(still).catch((error) => toast(errorText(error), true));
    });
  }

  /* ---------- payments ---------- */

  const money = (value) => `${Number(value || 0).toLocaleString("he-IL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₪`;
  const PAY_STATES = {
    paid: ["ok", "שולם"],
    granting: ["waiting", "שולם, המנוי נפתח"],
    open: ["waiting", "בדף התשלום"],
    abandoned: ["left", "לא הושלם"],
  };
  const who = (row) => `<td class="who">${row.userId ? `<a href="#/users/${esc(row.userId)}">${esc(row.name || "בלי שם")}</a>` : `<strong>${esc(row.name)}</strong>`}<small><bdi>${esc(row.email)}</bdi></small></td>`;
  const cell = (label, value, extra = "") => `<td data-label="${label}"${extra}>${value}</td>`;

  function paymentsTable(head, rows) {
    return `<div class="card table-card"><div class="scroll"><table class="stack">
      <thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
      <tbody>${rows.join("")}</tbody>
    </table></div></div>`;
  }

  // The list under the filters. Searching and switching lists only redraw this, from data already loaded.
  function paymentsBody(data) {
    const paid = data.orders.filter((o) => o.state === "paid" || o.state === "granting");
    const left = data.orders.filter((o) => o.state === "open" || o.state === "abandoned");
    const q = paymentsView.q.trim().toLowerCase();
    const match = (row) => !q || row.name.toLowerCase().includes(q) || row.email.toLowerCase().includes(q);
    const none = (text) => emptyNote(q ? "אין תוצאות לחיפוש." : text);

    if (paymentsView.list === "paid") {
      const rows = paid.filter(match);
      return rows.length ? paymentsTable(["משתמשת", "שולם", "סכום", "מנוי עד", "מצב", "תשלום ב־SUMIT", "מסמך"], rows.map((o) => `<tr>
        ${who(o)}${cell("שולם", timeLabel(o.paidAt))}${cell("סכום", money(o.amount))}${cell("מנוי עד", o.endsAt ? longDate(o.endsAt) : "-")}
        ${cell("מצב", tag(...PAY_STATES[o.state]))}${cell("תשלום ב־SUMIT", o.paymentId ?? "-", ' class="mono"')}${cell("מסמך", o.documentId ?? "-", ' class="mono"')}</tr>`)) : none("עדיין אין תשלומים.");
    }
    if (paymentsView.list === "failed") {
      const rows = data.failed.filter(match);
      return (data.failedError ? '<p class="empty">לא הצלחנו לקבל את הרשימה מ־SUMIT כרגע. נסי לרענן בעוד רגע.</p>' : "")
        + (rows.length ? paymentsTable(["משתמשת", "מתי", "סכום", "הסיבה לפי SUMIT", "תשלום ב־SUMIT"], rows.map((f) => `<tr>
        ${who(f)}${cell("מתי", timeLabel(f.date))}${cell("סכום", money(f.amount))}${cell("הסיבה", tag("blocked", esc(f.reason)))}${cell("תשלום ב־SUMIT", f.paymentId, ' class="mono"')}</tr>`)) : none("אין תשלומים שנכשלו ב־90 הימים האחרונים."));
    }
    if (paymentsView.list === "left") {
      const rows = left.filter(match);
      return rows.length ? paymentsTable(["משתמשת", "פתחה את דף התשלום", "סכום", "מצב"], rows.map((o) => `<tr>
        ${who(o)}${cell("פתחה", timeLabel(o.createdAt))}${cell("סכום", money(o.amount))}${cell("מצב", tag(...PAY_STATES[o.state]))}</tr>`)) : none("אין ניסיונות פתוחים.");
    }
    const rows = data.subscribers.filter(match);
    return rows.length ? paymentsTable(["משתמשת", "מנוי עד", "איך נפתח", "תשלום אחרון"], rows.map((u) => `<tr>
      ${who(u)}${cell("מנוי עד", `${longDate(u.endsAt)} <small class="muted">· ${daysLeft(u.endsAt)}</small>`)}
      ${cell("איך נפתח", u.source === "card" ? tag("ok", "תשלום באשראי") : tag("left", "נפתח ידנית"))}${cell("תשלום אחרון", u.lastPaidAt ? timeLabel(u.lastPaidAt) : "-")}</tr>`)) : none("אין כרגע מנויות פעילות.");
  }

  async function showPayments(still) {
    const data = await api("/payments");
    if (!still()) return;
    const { summary } = data;
    const count0 = (state) => data.orders.filter((o) => state.includes(o.state)).length;
    const lists = [
      ["paid", `שולמו · ${number(count0(["paid", "granting"]))}`],
      ["failed", `נכשלו · ${number(data.failed.length)}`],
      ["left", `לא הושלמו · ${number(count0(["open", "abandoned"]))}`],
      ["subscribers", `מנויות · ${number(data.subscribers.length)}`],
    ];
    const tiles = [
      ["הכנסות החודש", money(summary.revenueMonth), "לפי שעון ישראל"],
      ["סך הכול", money(summary.revenueTotal), count(summary.paymentsCount, "תשלום אחד", "תשלומים")],
      ["מנויות פעילות", number(summary.subscribers), "כולל מנויים שנפתחו ידנית"],
      ["לא הסתיימו בתשלום", number(summary.failed30 + summary.abandoned30), `30 יום: ${number(summary.failed30)} נכשלו, ${number(summary.abandoned30)} עזבו באמצע`],
    ];
    main.innerHTML = `
      <div class="head"><div><h1>תשלומים</h1><p class="muted">תשלומים באשראי דרך SUMIT, ניסיונות שלא הצליחו ומי מנויה עכשיו.</p></div></div>
      ${data.available ? "" : '<p class="card pay-off">התשלום באשראי כבוי: חסרים SUMIT_COMPANY_ID או SUMIT_API_KEY בהגדרות השרת. מה שמופיע כאן נשמר עד עכשיו.</p>'}
      <div class="tiles">${tiles.map(([label, value, note]) => `<div class="card tile"><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`).join("")}</div>
      <div class="filters">
        <input type="search" id="pay-q" placeholder="חיפוש לפי שם או מייל" aria-label="חיפוש לפי שם או מייל" value="${esc(paymentsView.q)}" />
        <div class="pay-lists">${segmented("איזו רשימה", lists, paymentsView.list)}</div>
      </div>
      <div id="pay-body">${paymentsBody(data)}</div>`;
    const redraw = () => { document.getElementById("pay-body").innerHTML = paymentsBody(data); };
    bindSegmented(main, (list) => {
      paymentsView.list = list;
      redraw();
    });
    document.getElementById("pay-q").addEventListener("input", (event) => {
      paymentsView.q = event.target.value;
      redraw();
    });
  }

  /* ---------- messages ---------- */

  async function refreshOpenCount() {
    setOpenCount((await api("/messages?filter=open")).open);
  }

  async function showMessages(still) {
    const data = await api(`/messages?${new URLSearchParams(messagesView)}`);
    if (!still()) return;
    if (!data.rows.length && data.total && messagesView.page > 1) {
      messagesView.page = Math.ceil(data.total / data.pageSize);
      await showMessages(still);
      return;
    }
    setOpenCount(data.open);
    const reload = () => showMessages(still);
    main.innerHTML = `
      <div class="head"><div><h1>פניות</h1><p class="muted">בקשות מנוי, ומה שנשלח דרך עמוד „צור קשר”.</p></div></div>
      ${segmented("סינון הפניות", [["open", `פתוחות${data.open ? ` · ${number(data.open)}` : ""}`], ["handled", "טופלו"], ["all", "הכול"]], messagesView.filter)}
      <div class="messages">
        ${data.rows.length ? data.rows.map((message) => messageCard(message)).join("") : emptyNote(messagesView.filter === "open" ? "אין פניות פתוחות. הכול טופל!" : "אין כאן פניות.")}
      </div>
      ${pagerHtml(data)}`;
    bindSegmented(main, (filter) => {
      Object.assign(messagesView, { filter, page: 1 });
      reload().catch((error) => toast(errorText(error), true));
    });
    bindMessages(main, reload);
    bindPager(main, messagesView, () => reload().catch((error) => toast(errorText(error), true)));
  }

  /* ---------- moving between screens ---------- */

  async function route() {
    const [tab, id] = window.location.hash.replace(/^#\/?/, "").split("/");
    const screens = { overview: showOverview, visits: showVisits, users: id ? showUser : showUsers, payments: showPayments, topics: showTopics, messages: showMessages };
    const name = Object.hasOwn(screens, tab) ? tab : "overview";
    const mine = ++visit;
    const still = () => mine === visit;
    document.querySelectorAll("[data-tab]").forEach((link) => {
      const on = link.dataset.tab === name;
      link.classList.toggle("active", on);
      if (on) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    main.innerHTML = '<p class="empty" role="status">רגע, טוענים…</p>';
    window.scrollTo(0, 0);
    try {
      await screens[name](still, id);
    } catch (error) {
      if (!still()) return;
      main.innerHTML = `<div class="empty"><p>${errorText(error)}</p><button type="button" class="ghost small" id="retry">לנסות שוב</button></div>`;
      document.getElementById("retry").addEventListener("click", route);
    }
  }

  window.addEventListener("hashchange", route);
  route();
  // The overview and the messages screen bring the count on their own.
  if (!/^#\/(overview|messages)/.test(window.location.hash) && window.location.hash) refreshOpenCount().catch(() => {});
})();
