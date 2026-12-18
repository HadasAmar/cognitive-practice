// Sign-in through Firebase Authentication: Google, or email + password.
// Email accounts must verify their address before they can practice.
// Exposes window.Auth and reports every state change to window.onAuthChange(user | null).

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  reload,
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-auth.js";

const config = window.FIREBASE_CONFIG || {};

if (config.apiKey) {
  const auth = getAuth(initializeApp(config));
  auth.languageCode = "he";

  const toUser = (user) => user && {
    uid: user.uid,
    name: user.displayName || "",
    email: user.email || "",
    verified: user.emailVerified,
    provider: user.providerData[0]?.providerId === "google.com" ? "google" : "password",
  };
  const report = () => window.onAuthChange?.(toUser(auth.currentUser));

  window.Auth = {
    async google() {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      try {
        await signInWithPopup(auth, provider);
      } catch (error) {
        if (error.code === "auth/popup-blocked") return signInWithRedirect(auth, provider);
        throw error;
      }
    },
    async signUp(name, email, password) {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName: name });
      await sendEmailVerification(user);
      report();
    },
    signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
    resendVerification: () => sendEmailVerification(auth.currentUser),
    async refresh() {
      if (!auth.currentUser) return null;
      await reload(auth.currentUser);
      report();
      return toUser(auth.currentUser);
    },
    resetPassword: (email) => sendPasswordResetEmail(auth, email),
    signOut: () => signOut(auth),
  };

  onAuthStateChanged(auth, report);
}
