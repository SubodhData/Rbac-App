export default function Footer() {
  return (
    <footer className="footer-strip">
      <div className="container d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
        <span>© {new Date().getFullYear()} Accessa RBAC Console</span>
        <span className="font-mono">role-based access · jwt · 2fa</span>
      </div>
    </footer>
  );
}
