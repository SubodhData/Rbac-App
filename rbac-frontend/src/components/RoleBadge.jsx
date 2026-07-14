export default function RoleBadge({ role }) {
  const isAdmin = role === "admin";
  return (
    <span className={`role-badge ${isAdmin ? "admin" : "user"}`}>
      <span className="status-dot on" style={{ background: isAdmin ? "#b98a3f" : "#17786b" }} />
      {role}
    </span>
  );
}
