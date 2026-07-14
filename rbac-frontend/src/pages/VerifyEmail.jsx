import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { authApi } from "../api/auth";
import Spinner from "../components/Spinner";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("This verification link is missing its token.");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await authApi.verifyEmail(token);
        if (cancelled) return;
        setStatus("success");
        setMessage(res.data.message);
      } catch (err) {
        if (cancelled) return;
        setStatus("error");
        setMessage(err.response?.data?.message || "Verification failed.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="auth-shell">
      <div className="w-100" style={{ maxWidth: 440 }}>
        <div className="keycard">
          <div className="keycard-header">
            <div className="keycard-chip" aria-hidden="true" />
            <h1 className="h4 mb-1">Email verification</h1>
          </div>
          <div className="keycard-body">
            {status === "loading" && <Spinner label="Verifying your email…" />}

            {status === "success" && (
              <>
                <div className="alert alert-success" style={{ borderRadius: 8 }}>
                  {message}
                </div>
                <Link to="/login" className="btn btn-brass w-100">
                  Continue to sign in
                </Link>
              </>
            )}

            {status === "error" && (
              <>
                <div className="alert alert-danger" style={{ borderRadius: 8 }}>
                  {message}
                </div>
                <Link to="/login" className="btn btn-outline-ink w-100">
                  Back to sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
