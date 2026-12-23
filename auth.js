// Talks to the site's own server (/api) for accounts and history.
// Exposes window.Auth and reports every sign-in change to window.onAuthChange(user | null).
(() => {
  const CHECK_MS = 60 * 1000;
  let signedIn = false;

  // This device is not one of the account's three (server/devices.js). Gets from the server the token that lets her
  // ask for a reset from here, then tells the page.
  let deviceLimitShown = false;
  function deviceLimit(info) {
    if (deviceLimitShown) return;
    deviceLimitShown = true;
    signedIn = false;
    Promise.resolve(info || api("/auth/me").then((me) => me.devices))
      .catch(() => null)
      .then((found) => window.onDeviceLimit?.(found || {}));
  }

  // The account was opened somewhere else, and only one place works at a time. Told once per sign-in.
  function replaced() {
    if (!signedIn) return;
    signedIn = false;
    window.onSessionReplaced?.();
  }

  async function api(path, { method = "GET", body, keepalive = false } = {}) {
    let response;
    try {
      response = await fetch(`/api${path}`, {
        method,
        keepalive, // lets a small save finish while the page is closing
        credentials: "same-origin",
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch {
      const error = new Error("network");
      error.code = "network";
      throw error;
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.error || "server");
      error.code = data.error || "server";
      error.data = data;
      if (error.code === "session_replaced") replaced();
      // In the middle of a visit. A refused sign-in is shown by the sign-in form itself.
      if (error.code === "too_many_devices" && signedIn) deviceLimit();
      throw error;
    }
    return data;
  }

  const report = (user) => {
    signedIn = Boolean(user);
    if (user) deviceLimitShown = false;
    return window.onAuthChange?.(user || null);
  };
  const post = (path, body) => api(path, { method: "POST", body: body || {} });

  window.Auth = {
    googleClientId: null,

    async signUp(name, age, email, password) {
      report((await post("/auth/signup", { name, age, email, password })).user);
    },
    setAge: (age) => post("/auth/age", { age }).then((data) => data.user),
    ageLater: () => post("/auth/age", { later: true }),
    async signIn(email, password) {
      report((await post("/auth/login", { email, password })).user);
    },
    async google(credential) {
      report((await post("/auth/google", { credential })).user);
    },
    resendVerification: () => post("/auth/resend"),
    async refresh() {
      const { user, replaced: elsewhere, devices } = await api("/auth/me");
      if (devices) deviceLimit(devices);
      else if (elsewhere) replaced();
      else report(user);
      return user;
    },
    resetPassword: (email) => post("/auth/forgot", { email }),
    async setNewPassword(token, password) {
      report((await post("/auth/reset", { token, password })).user);
    },
    // From a refused device: asks the site's owner to reset the account's devices.
    requestDeviceReset: (token, note) => post("/auth/devices-request", { token, note }),
    async signOut() {
      await post("/auth/logout");
      report(null);
    },

    // Card payment (server/payments.js): true when the server can take one.
    checkoutAvailable: false,
    // The address of SUMIT's payment page for this account.
    startCheckout: () => post("/subscription/checkout").then((data) => data.url),
    // After coming back from SUMIT: asks the server to check the payment, a few times, since it can take a moment.
    // Gives back the account as it is now, without reporting it (the caller decides what to show).
    async confirmPayment(paymentId) {
      let user = null;
      // Each try is one call to SUMIT, whose quota is small.
      for (let i = 0; i < 3; i += 1) {
        if (i) await new Promise((resolve) => setTimeout(resolve, 3000));
        user = (await post("/subscription/checkout/confirm", { paymentId }).catch(() => ({}))).user || user;
        if (user?.access) break;
      }
      return user;
    },

    // Asks the site's owner for a subscription. She opens it by hand, after the payment.
    async requestSubscription(phone, note) {
      report((await post("/subscription/request", { phone, note })).user);
    },

    history: {
      load: () => api("/history").then((data) => ({ rows: data.rows || [], practiced: data.practiced || [] })),
      save: (rows) => post("/history", { rows }),
      clear: () => api("/history", { method: "DELETE" }),
    },

    // Questions this account has already met: { sectionId: [keys, oldest first] }.
    seen: {
      load: () => api("/seen").then((data) => data.seen || {}),
      save: (seen) => api("/seen", { method: "POST", body: { seen }, keepalive: true }),
    },
  };

  Promise.all([api("/config").catch(() => ({})), api("/auth/me"), api("/subscription/checkout").catch(() => ({}))])
    .then(([config, me, checkout]) => {
      window.Auth.googleClientId = config.googleClientId || null;
      window.Auth.checkoutAvailable = checkout.available === true;
      if (me.devices) deviceLimit(me.devices);
      else if (me.replaced) window.onSessionReplaced?.();
      else report(me.user);
    })
    .catch(() => window.onAuthFailed?.());

  // Most of a round runs without the server, so an open page asks once a minute, and when she comes back to it.
  function check() {
    if (!signedIn || document.visibilityState !== "visible") return;
    api("/auth/me").then((me) => {
      if (me.devices) deviceLimit(me.devices);
      else if (me.replaced) replaced();
    }).catch(() => {});
  }
  setInterval(check, CHECK_MS);
  document.addEventListener("visibilitychange", check);
})();
