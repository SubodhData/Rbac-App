import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="auth-shell text-center">
      <div>
        <div className="font-mono text-muted-soft mb-2">error · 404</div>
        <h1 className="h3 mb-2">Page not found</h1>
        <p className="text-muted-soft mb-4">
          That badge doesn't scan to anything we recognize.
        </p>
        <Link to="/" className="btn btn-brass">
          Back to safety
        </Link>
      </div>
    </div>
  );
}
