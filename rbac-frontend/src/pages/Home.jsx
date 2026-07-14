import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="auth-shell">
      <div className="text-center" style={{ maxWidth: 560 }}>
        <div
          className="keycard-chip mx-auto mb-3"
          style={{ width: 48, height: 34 }}
          aria-hidden="true"
        />
        <h1 className="display-6 brand-mark mb-2">Accessa</h1>
        <p className="text-muted-soft mb-4">
          A role-based access console with email verification, two-factor
          authentication, and admin oversight — built on your Node &amp;
          Express RBAC API.
        </p>
        <div className="d-flex gap-2 justify-content-center flex-wrap">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-brass">
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-brass">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-outline-ink">
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
