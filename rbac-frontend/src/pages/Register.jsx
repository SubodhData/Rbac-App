import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AlertBanner from "../components/AlertBanner";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setErrors({});
    setSubmitting(true);
    try {
      await register(form.name, form.email, form.password);
      setSuccess(
        "Account created. We've sent a verification link to your email — verify it before signing in."
      );
      setForm({ name: "", email: "", password: "" });
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors?.fieldErrors) {
        setErrors(data.errors.fieldErrors);
      }
      setError(data?.message || "Registration failed. Please try again.");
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
            <h1 className="h4 mb-1">Request access</h1>
            <p className="text-muted-soft small mb-0">
              Create your account to enter the console.
            </p>
          </div>
          <div className="keycard-body">
            <AlertBanner variant="danger" onClose={() => setError("")}>
              {error}
            </AlertBanner>
            <AlertBanner variant="success" onClose={() => setSuccess("")}>
              {success}
            </AlertBanner>

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label" htmlFor="name">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  className="form-control"
                  value={form.name}
                  onChange={update("name")}
                  required
                  minLength={3}
                  autoComplete="name"
                />
                {errors.name && (
                  <div className="text-danger small mt-1">{errors.name[0]}</div>
                )}
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={update("email")}
                  required
                  autoComplete="email"
                />
                {errors.email && (
                  <div className="text-danger small mt-1">{errors.email[0]}</div>
                )}
              </div>

              <div className="mb-4">
                <label className="form-label" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  className="form-control"
                  value={form.password}
                  onChange={update("password")}
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
                <div className="form-text">At least 6 characters.</div>
                {errors.password && (
                  <div className="text-danger small mt-1">{errors.password[0]}</div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-brass w-100"
                disabled={submitting}
              >
                {submitting ? "Creating account…" : "Create account"}
              </button>
            </form>

            <div className="divider-scan" />
            <p className="text-center small text-muted-soft mb-0">
              Already have access?{" "}
              <Link to="/login" className="fw-semibold text-decoration-none">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
