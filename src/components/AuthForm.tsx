import { useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { authErrorMessage, getFirebaseAuth } from "@/lib/firebase";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const navigate = useNavigate();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState<{ text: string; error: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg({ text: mode === "login" ? "Logging in..." : "Creating account...", error: false });
    try {
      const auth = await getFirebaseAuth();
      const fb = await import("firebase/auth");
      if (mode === "login") {
        await fb.signInWithEmailAndPassword(auth, email.trim(), password);
        setMsg({ text: "Login successful!", error: false });
      } else {
        const cred = await fb.createUserWithEmailAndPassword(auth, email.trim(), password);
        await fb.updateProfile(cred.user, { displayName: name.trim() });
        setMsg({ text: "Account created!", error: false });
      }
      setTimeout(() => void navigate({ to: "/account", replace: true }), 500);
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      setMsg({ text: authErrorMessage(code, "Something went wrong. Try again."), error: true });
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <button className="auth-back" type="button" aria-label="Go back" onClick={() => router.history.canGoBack() ? router.history.back() : void navigate({ to: "/welcome" })}><ArrowLeft /></button>
      <div className="auth-content">
        <h1 className="auth-title">{mode === "login" ? "Hello again!" : <>Welcome to<br />PlayNime!</>}</h1>
        <form onSubmit={submit}>
          {mode === "register" && <div className="auth-field"><input placeholder="Username" required value={name} onChange={(e) => setName(e.target.value)} /></div>}
          <div className="auth-field"><input type="email" placeholder="E-mail" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="auth-field">
            <input type={show ? "text" : "password"} placeholder="Password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="auth-toggle" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>{show ? <EyeOff /> : <Eye />}</button>
          </div>
          <button type="submit" className="auth-btn auth-btn-outline" disabled={busy}>{mode === "login" ? "Login" : "Register"}</button>
          <p className={`auth-message ${msg?.error ? "is-error" : ""}`}>{msg?.text}</p>
        </form>
      </div>
    </main>
  );
}
