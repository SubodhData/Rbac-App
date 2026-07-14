import { useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../api/auth";
import AlertBanner from "../components/AlertBanner";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);
    try {
      const res = await authApi.forgetPassword(email);
      setMessage(
        res.data.message ||
          "If an account exists for that email, a reset link is on its way."
      );
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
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
            <h1 className="h4 mb-1">Reset your password</h1>
            <p className="text-muted-soft small mb-0">
              We'll email you a link to choose a new one.
            </p>
          </div>
          <div className="keycard-body">
            <AlertBanner variant="danger" onClose={() => setError("")}>
              {error}
            </AlertBanner>
            <AlertBanner variant="success" onClose={() => setMessage("")}>
              {message}
            </AlertBanner>

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-4">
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
              <button
                type="submit"
                className="btn btn-brass w-100"
                disabled={submitting}
              >
                {submitting ? "Sending…" : "Send reset link"}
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
