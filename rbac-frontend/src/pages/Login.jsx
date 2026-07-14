import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../api/auth";
import AlertBanner from "../components/AlertBanner";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [needs2FA, setNeeds2FA] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password, needs2FA ? code : undefined);
      navigate(from, { replace: true });
    } catch (err) {
      const data = err.response?.data;
      const msg = data?.message || "Login failed. Please try again.";
      if (msg.toLowerCase().includes("two factor code is required")) {
        setNeeds2FA(true);
        setError("Enter the 6-digit code from your authenticator app.");
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="w-100" style={{ maxWidth: 440 }}>
        <div className="keycard">
          <div className="keycard-header">
            <div className="keycard-chip" aria-hidden="true" />
            <h1 className="h4 mb-1">Sign in</h1>
            <p className="text-muted-soft small mb-0">
              Present your credentials to unlock the console.
            </p>
          </div>
          <div className="keycard-body">
            <AlertBanner
              variant={needs2FA ? "warning" : "danger"}
              onClose={() => setError("")}
            >
              {error}
            </AlertBanner>

            <form onSubmit={handleSubmit} noValidate>
              <fieldset disabled={needs2FA}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <label className="form-label mb-0" htmlFor="password">
                      Password
                    </label>
                    <Link to="/forgot-password" className="small text-decoration-none">
                      Forgot?
                    </Link>
                  </div>
                  <input
                    id="password"
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </div>
              </fieldset>

              {needs2FA && (
                <div className="mb-4">
                  <label className="form-label" htmlFor="code">
                    Authenticator code
                  </label>
                  <input
                    id="code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="form-control otp-input"
                    placeholder="000000"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    autoFocus
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-link btn-sm px-0 mt-1"
                    onClick={() => {
                      setNeeds2FA(false);
                      setCode("");
                      setError("");
                    }}
                  >
                    Use a different account
                  </button>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-brass w-100 mb-3"
                disabled={submitting}
              >
                {submitting ? "Verifying…" : needs2FA ? "Verify & sign in" : "Sign in"}
              </button>
            </form>

            <div className="d-flex align-items-center gap-2 my-3">
              <div className="flex-grow-1 divider-scan m-0" />
              <span className="small text-muted-soft">or</span>
              <div className="flex-grow-1 divider-scan m-0" />
            </div>

            <a
              href={authApi.googleLoginUrl()}
              className="btn btn-outline-ink w-100"
            >
              Continue with Google
            </a>

            <p className="text-center small text-muted-soft mt-4 mb-0">
              Need an account?{" "}
              <Link to="/register" className="fw-semibold text-decoration-none">
                Request access
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
