// The contact form on /contact: POST /api/contact (server/contact.js).
(() => {
  const form = document.getElementById("contact");
  const sent = document.getElementById("sent");
  const error = document.getElementById("c-error");
  const go = form.querySelector("button");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.textContent = "";
    go.disabled = true;
    try {
      const { name, email, message, website } = form.elements;
      const res = await fetch("/api/contact", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.value, email: email.value, message: message.value, website: website.value }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        form.reset();
        form.hidden = true;
        sent.hidden = false;
        sent.focus();
      } else {
        error.textContent = data.message || "משהו השתבש בדרך. נסי שוב בעוד רגע.";
        form.elements[data.field]?.focus();
      }
    } catch {
      error.textContent = "נראה שאין חיבור לאינטרנט. בדקי את הרשת ונסי שוב.";
    }
    go.disabled = false;
  });
  document.getElementById("again").addEventListener("click", () => {
    sent.hidden = true;
    form.hidden = false;
    form.elements.message.focus();
  });
})();
