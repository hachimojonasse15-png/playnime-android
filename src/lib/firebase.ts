// Firebase web config is publishable (safe in client code).
const firebaseConfig = {
  apiKey: "AIzaSyCOjDokkcdI2-upQMZa5BwOlCbCqUrtmPY",
  authDomain: "playnime-aca11.firebaseapp.com",
  projectId: "playnime-aca11",
  storageBucket: "playnime-aca11.firebasestorage.app",
  messagingSenderId: "397199669163",
  appId: "1:397199669163:web:7273fc848f9a50aead04ee",
};

// Browser-only: call from effects or event handlers.
export async function getFirebaseAuth() {
  const { initializeApp, getApps } = await import("firebase/app");
  const { getAuth } = await import("firebase/auth");
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  return getAuth(app);
}

export function authErrorMessage(code: string, fallback: string) {
  switch (code) {
    case "auth/email-already-in-use": return "This email is already registered.";
    case "auth/weak-password": return "Password must be at least 6 characters.";
    case "auth/invalid-email": return "Invalid email.";
    case "auth/user-not-found": return "Account not found.";
    case "auth/wrong-password":
    case "auth/invalid-credential": return "Incorrect email or password.";
    case "auth/popup-closed-by-user": return "Google sign-in was closed.";
    case "auth/unauthorized-domain": return "This site is not yet authorized in Firebase (Authentication → Settings → Authorized domains).";
    default: return fallback;
  }
}
