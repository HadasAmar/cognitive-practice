// The share button in the top strip: on every screen of the site, and on the information pages (server/pages.js).
// It opens a small panel with the message: send it on WhatsApp, or copy it. Looks: share.css.
(() => {
  const SHARE_TEXT =
    "היי, מצאתי אתר חינמי וממש נוח לתרגול לקראת מבחנים קוגניטיביים — סדרות, צורות, תחביר ועוד, עם טיימר וגרפים. יש שם גם מבחן לדוגמה בלי להירשם, שווה לנסות.";
  // The address the site is open at, so the link is right wherever the site is hosted.
  const SHARE_URL = `${window.location.origin}/`;
  const MESSAGE = `${SHARE_TEXT}\n${SHARE_URL}`;
  const COPIED_MS = 2500;
  const EDGE = 12;

  const icon = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  const ICONS = {
    share: icon('<circle cx="17.5" cy="5.5" r="2.7"/><circle cx="6.5" cy="12" r="2.7"/><circle cx="17.5" cy="18.5" r="2.7"/><path d="M8.9 10.6 15.1 6.9M8.9 13.4l6.2 3.7"/>'),
    whatsapp: icon('<path d="M4 20l1.2-4.1A8.2 8.2 0 1 1 8.3 18.9z"/><path d="M9.3 8.3c.3-.5.9-.5 1.2 0l.6 1.1c.2.3.1.7-.1.9l-.4.4c.5 1 1.2 1.7 2.2 2.2l.4-.4c.2-.2.6-.3.9-.1l1.1.6c.5.3.5.9 0 1.2-2.6 1.6-7.5-3.3-5.9-5.9z"/>'),
    copy: icon('<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.2"/><path d="M15.5 8.5V6.2A2.2 2.2 0 0 0 13.3 4H6.2A2.2 2.2 0 0 0 4 6.2v7.1a2.2 2.2 0 0 0 2.2 2.2h2.3"/>'),
    check: icon('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  };

  const root = document.createElement("div");
  root.className = "share";
  root.innerHTML = `
    <button type="button" class="share-btn" aria-label="שתפי את האתר" title="שתפי את האתר" aria-expanded="false" aria-controls="share-panel">
      ${ICONS.share}<span class="share-label">שתפי</span>
    </button>
    <div class="share-panel" id="share-panel" role="group" aria-labelledby="share-title" hidden>
      <p class="share-title" id="share-title">מכירה מישהי שזה יכול לעזור לה?</p>
      <div class="share-message">
        <p class="share-text">${SHARE_TEXT}</p>
        <p class="share-url" dir="ltr"></p>
      </div>
      <a class="share-action share-whatsapp" href="https://wa.me/?text=${encodeURIComponent(MESSAGE)}" target="_blank" rel="noopener noreferrer">${ICONS.whatsapp}<span>שליחה בוואטסאפ</span></a>
      <button type="button" class="share-action share-copy"></button>
      <span class="share-status" role="status"></span>
    </div>`;

  const button = root.querySelector(".share-btn");
  const panel = root.querySelector(".share-panel");
  const copy = root.querySelector(".share-copy");
  const status = root.querySelector(".share-status");
  root.querySelector(".share-url").textContent = SHARE_URL;

  let copiedTimer = null;
  function showCopy(result) {
    clearTimeout(copiedTimer);
    const label = {
      done: "הועתק! נשאר רק להדביק",
      failed: "ההעתקה לא הצליחה. נסי שוב.",
    }[result];
    copy.classList.toggle("done", result === "done");
    copy.innerHTML = `${result === "done" ? ICONS.check : ICONS.copy}<span>${label || "העתקת הטקסט"}</span>`;
    status.textContent = label || "";
    if (label) copiedTimer = setTimeout(showCopy, COPIED_MS);
  }

  // Under the button, its right edge on the button's right edge, and always inside the screen.
  function place() {
    if (panel.hidden) return;
    const box = button.getBoundingClientRect();
    const width = panel.offsetWidth;
    const max = document.documentElement.clientWidth - EDGE - width;
    panel.style.left = `${Math.max(EDGE, Math.min(max, box.right - width))}px`;
    panel.style.top = `${root.parentElement.getBoundingClientRect().bottom + 8}px`;
  }

  function toggle(open) {
    panel.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    if (!open) return;
    showCopy();
    place();
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(MESSAGE);
      return true;
    } catch {
      // No clipboard access (an old browser, or a page without https): copy through a hidden field.
      const field = document.createElement("textarea");
      field.value = MESSAGE;
      field.style.cssText = "position:fixed;top:0;opacity:0";
      root.append(field);
      field.select();
      let done = false;
      try {
        done = document.execCommand("copy");
      } catch {
        /* ignore */
      }
      field.remove();
      copy.focus();
      return done;
    }
  }

  button.addEventListener("click", () => toggle(panel.hidden));
  copy.addEventListener("click", async () => showCopy((await copyMessage()) ? "done" : "failed"));
  root.querySelector(".share-whatsapp").addEventListener("click", () => toggle(false));
  document.addEventListener("pointerdown", (event) => {
    if (!panel.hidden && !root.contains(event.target)) toggle(false);
  });
  document.addEventListener("focusin", (event) => {
    if (!panel.hidden && !root.contains(event.target)) toggle(false);
  });
  root.addEventListener("keydown", (event) => {
    if (panel.hidden) return;
    // While the panel is open, the keys belong to it and not to the question behind it.
    event.stopPropagation();
    if (event.key === "Escape") {
      toggle(false);
      button.focus();
    }
  });
  window.addEventListener("resize", place);
  // The button shrinks to a circle when a question opens.
  new ResizeObserver(place).observe(button);

  showCopy();
  const header = document.querySelector("header.top");
  header.insertBefore(root, header.querySelector(":scope > .btn"));
})();
