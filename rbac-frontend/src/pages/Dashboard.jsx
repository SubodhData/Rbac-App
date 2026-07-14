import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import RoleBadge from "../components/RoleBadge";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="container py-4 py-md-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">Welcome back{user?.name ? `, ${user.name}` : ""}</h1>
          <p className="text-muted-soft mb-0">
            Here's the current status of your access badge.
          </p>
        </div>
        <RoleBadge role={user?.role} />
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <div className="stat-label">Email</div>
            <div
              className="fw-semibold mt-1 text-truncate"
              title={user?.email}
              style={{ fontSize: "0.95rem" }}
            >
              {user?.email}
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <div className="stat-label">Email status</div>
            <div className="stat-value" style={{ fontSize: "1.1rem" }}>
              <span
                className={`status-dot ${user?.isEmailVerified ? "on" : "off"} me-2`}
              />
              {user?.isEmailVerified ? "Verified" : "Unverified"}
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <div className="stat-label">Two-factor auth</div>
            <div className="stat-value" style={{ fontSize: "1.1rem" }}>
              <span
                className={`status-dot ${user?.twoFactorEnabled ? "on" : "off"} me-2`}
              />
              {user?.twoFactorEnabled ? "Enabled" : "Disabled"}
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <div className="stat-label">Role</div>
            <div className="stat-value" style={{ fontSize: "1.1rem" }}>
              {user?.role}
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="keycard h-100">
            <div className="keycard-header">
              <h2 className="h6 mb-1">Account security</h2>
              <p className="text-muted-soft small mb-0">
                Manage two-factor authentication for your account.
              </p>
            </div>
            <div className="keycard-body">
              <Link to="/security" className="btn btn-outline-ink w-100">
                Go to security settings
              </Link>
            </div>
          </div>
        </div>

        {user?.role === "admin" && (
          <div className="col-md-6">
            <div className="keycard h-100">
              <div className="keycard-header">
                <h2 className="h6 mb-1">User directory</h2>
                <p className="text-muted-soft small mb-0">
                  You have admin clearance — view every registered user.
                </p>
              </div>
              <div className="keycard-body">
                <Link to="/admin/users" className="btn btn-outline-ink w-100">
                  Open admin console
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
