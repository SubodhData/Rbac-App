import { useEffect, useState } from "react";
import { adminApi } from "../api/auth";
import RoleBadge from "../components/RoleBadge";
import Spinner from "../components/Spinner";
import AlertBanner from "../components/AlertBanner";

export default function AdminUsers() {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await adminApi.listUsers();
        if (!cancelled) setUsers(res.data.users);
      } catch (err) {
        if (!cancelled)
          setError(err.response?.data?.message || "Could not load users.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = (users || []).filter((u) =>
    u.email.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="container py-4 py-md-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">User directory</h1>
          <p className="text-muted-soft mb-0">
            Every account registered on the console.
          </p>
        </div>
        <input
          type="search"
          className="form-control"
          style={{ maxWidth: 260 }}
          placeholder="Search by email…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <AlertBanner variant="danger" onClose={() => setError("")}>
        {error}
      </AlertBanner>

      {!users && !error && <Spinner label="Loading directory…" />}

      {users && (
        <div className="keycard">
          <div className="table-responsive">
            <table className="table table-access mb-0">
              <thead>
                <tr>
                  <th className="ps-4">Email</th>
                  <th>Role</th>
                  <th>Email status</th>
                  <th className="pe-4">Joined</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center text-muted-soft py-4">
                      No users match "{query}".
                    </td>
                  </tr>
                )}
                {filtered.map((u) => (
                  <tr key={u.id}>
                    <td className="ps-4">{u.email}</td>
                    <td>
                      <RoleBadge role={u.role} />
                    </td>
                    <td>
                      <span
                        className={`status-dot ${
                          u.isEmailVarified ? "on" : "off"
                        } me-2`}
                      />
                      {u.isEmailVarified ? "Verified" : "Unverified"}
                    </td>
                    <td className="pe-4 font-mono small">
                      {u.createdAt
                        ? new Date(u.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
