import { Link } from "react-router-dom";

export default function Unauthorized() {
  return (
    <div className="auth-shell text-center">
      <div>
        <div className="font-mono text-muted-soft mb-2">error · 403</div>
        <h1 className="h3 mb-2">Clearance required</h1>
        <p className="text-muted-soft mb-4">
          Your role doesn't have access to this area of the console.
        </p>
        <Link to="/dashboard" className="btn btn-brass">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
