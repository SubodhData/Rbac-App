export default function Spinner({ label = "Loading…", full = false }) {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center gap-2 text-muted-soft ${
        full ? "auth-shell" : "py-5"
      }`}
    >
      <div className="spinner-border" style={{ color: "var(--brass)" }} role="status">
        <span className="visually-hidden">{label}</span>
      </div>
      <div className="small font-mono">{label}</div>
    </div>
  );
}
