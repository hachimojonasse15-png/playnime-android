import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const app = initializeApp({
  apiKey: "AIzaSyCOjDokkcdI2-upQMZa5BwOlCbCqUrtmPY",
  authDomain: "playnime-aca11.firebaseapp.com",
  projectId: "playnime-aca11",
  storageBucket: "playnime-aca11.firebasestorage.app",
  messagingSenderId: "397199669163",
  appId: "1:397199669163:web:7273fc848f9a50aead04ee"
});
export const auth = getAuth(app);
// Guarda os dados da conta para a página account.html mostrar o email
export function saveUser(user){
  const p = JSON.parse(localStorage.getItem("playnime_profile") || "{}");
  p.email = user.email || "";
  p.name = p.name || user.displayName || (user.email || "").split("@")[0];
  p.username = p.username || (user.displayName || (user.email||"").split("@")[0]).replace(/\s+/g,"").slice(0,18);
  if (!p.avatar && user.photoURL) p.avatar = user.photoURL;
  localStorage.setItem("playnime_profile", JSON.stringify(p));
}
export function errMsg(code){
  return ({"auth/email-already-in-use":"This email is already registered.","auth/weak-password":"Password must be at least 6 characters.","auth/invalid-email":"Invalid email.","auth/user-not-found":"Account not found.","auth/wrong-password":"Incorrect email or password.","auth/invalid-credential":"Incorrect email or password.","auth/popup-closed-by-user":"Google sign-in was closed.","auth/unauthorized-domain":"Add this site in Firebase → Authentication → Authorized domains."})[code] || "Something went wrong. Try again.";
}
