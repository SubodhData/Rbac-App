export default function AlertBanner({ variant = "danger", children, onClose }) {
  if (!children) return null;
  return (
    <div
      className={`alert alert-${variant} d-flex align-items-start justify-content-between gap-2`}
      role="alert"
      style={{ borderRadius: 8, fontSize: "0.9rem" }}
    >
      <div>{children}</div>
      {onClose && (
        <button
          type="button"
          className="btn-close"
          aria-label="Close"
          onClick={onClose}
        />
      )}
    </div>
  );
}
