import { type FormEvent, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { session, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const target = (location.state as { from?: string } | null)?.from ?? "/orders";
  if (session) return <Navigate to={target} replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const message = mode === "login" ? await signIn(email, password) : await signUp(fullName.trim(), email, password);
    setBusy(false);
    if (message) setError(message === "Invalid login credentials" ? "That email and password don't match an account. Check them, or sign up below." : message);
    else navigate(target, { replace: true });
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h1>{mode === "login" ? "Log in" : "Create an account"}</h1>
      {mode === "signup" && (
        <label>
          Full name
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} required autoComplete="name" />
        </label>
      )}
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
      </label>
      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="btn" disabled={busy}>{mode === "login" ? "Log in" : "Sign up"}</button>
      <p className="muted">
        {mode === "login" ? (
          <>No account yet? <Link to="/signup">Sign up</Link></>
        ) : (
          <>Already registered? <Link to="/login">Log in</Link></>
        )}
      </p>
    </form>
  );
}
