import { useState } from "react";
import { LoaderCircle, Workflow } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiRequest, TOKEN_KEY } from "../auth.js";

export default function Login({ onAuthenticated }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const data = await apiRequest(
        "/api/auth/login",
        { method: "POST", body: JSON.stringify({ email, password }) },
        false
      );

      sessionStorage.setItem(TOKEN_KEY, data.token);
      onAuthenticated(data.user);
      const destination = location.state?.from;
      const redirectTo = destination?.pathname && destination.pathname !== "/login"
        ? `${destination.pathname}${destination.search || ""}${destination.hash || ""}`
        : "/workflows";
      navigate(redirectTo, { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-heading">
        <div className="login-brand">
          <span className="login-brand-mark"><Workflow size={21} /></span>
          <span>flowpilot</span>
        </div>

        <div className="login-copy">
          <span className="eyebrow">WORKSPACE ACCESS</span>
          <h1 id="login-heading">Welcome back</h1>
          <p>Sign in to manage your approval workflows.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} aria-busy={submitting}>
          <label className="form-field">
            Email address
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={submitting}
            />
          </label>

          <label className="form-field">
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={submitting}
            />
          </label>

          {error && <p className="login-error" role="alert">{error}</p>}

          <button className="button button-primary login-submit" disabled={submitting}>
            {submitting && <LoaderCircle className="spin" size={16} />}
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
