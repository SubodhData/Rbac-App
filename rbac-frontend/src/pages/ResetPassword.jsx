import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authApi } from "../api/auth";
import AlertBanner from "../components/AlertBanner";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("This reset link is missing its token.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await authApi.resetPassword(token, password);
      navigate("/login", {
        replace: true,
        state: { from: "/dashboard" },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Could not reset password.");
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
            <h1 className="h4 mb-1">Choose a new password</h1>
          </div>
          <div className="keycard-body">
            <AlertBanner variant="danger" onClose={() => setError("")}>
              {error}
            </AlertBanner>

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label" htmlFor="password">
                  New password
                </label>
                <input
                  id="password"
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                  autoComplete="new-password"
                />
              </div>
              <div className="mb-4">
                <label className="form-label" htmlFor="confirm">
                  Confirm password
                </label>
                <input
                  id="confirm"
                  type="password"
                  className="form-control"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  minLength={6}
                  required
                  autoComplete="new-password"
                />
              </div>
              <button
                type="submit"
                className="btn btn-brass w-100"
                disabled={submitting}
              >
                {submitting ? "Saving…" : "Save new password"}
              </button>
            </form>

            <div className="divider-scan" />
            <p className="text-center small text-muted-soft mb-0">
              <Link to="/login" className="fw-semibold text-decoration-none">
                Back to sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
