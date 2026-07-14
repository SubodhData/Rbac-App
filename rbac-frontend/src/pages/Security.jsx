import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../api/auth";
import AlertBanner from "../components/AlertBanner";

export default function Security() {
  const { user, refreshMe } = useAuth();
  const [setupData, setSetupData] = useState(null); // { optAuthUrl, secret }
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loadingSetup, setLoadingSetup] = useState(false);
  const [verifying, setVerifying] = useState(false);

  async function startSetup() {
    setError("");
    setSuccess("");
    setLoadingSetup(true);
    try {
      const res = await authApi.setup2FA();
      setSetupData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not start 2FA setup.");
    } finally {
      setLoadingSetup(false);
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    setError("");
    setVerifying(true);
    try {
      await authApi.verify2FA(code);
      setSuccess("Two-factor authentication is now enabled on your account.");
      setSetupData(null);
      setCode("");
      await refreshMe();
    } catch (err) {
      setError(err.response?.data?.message || "That code didn't verify.");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="container py-4 py-md-5" style={{ maxWidth: 720 }}>
      <h1 className="h3 mb-1">Security</h1>
      <p className="text-muted-soft mb-4">
        Add a second factor so sign-ins need your password and a rotating code.
      </p>

      <AlertBanner variant="danger" onClose={() => setError("")}>
        {error}
      </AlertBanner>
      <AlertBanner variant="success" onClose={() => setSuccess("")}>
        {success}
      </AlertBanner>

      <div className="keycard">
        <div className="keycard-header d-flex justify-content-between align-items-start flex-wrap gap-2">
          <div>
            <h2 className="h6 mb-1">Authenticator app (TOTP)</h2>
            <p className="text-muted-soft small mb-0">
              Use Google Authenticator, Authy, or any TOTP-compatible app.
            </p>
          </div>
          <span
            className={`role-badge ${user?.twoFactorEnabled ? "user" : "admin"}`}
          >
            {user?.twoFactorEnabled ? "Enabled" : "Not enabled"}
          </span>
        </div>

        <div className="keycard-body">
          {!setupData && (
            <button
              className="btn btn-brass"
              onClick={startSetup}
              disabled={loadingSetup}
            >
              {loadingSetup
                ? "Generating…"
                : user?.twoFactorEnabled
                ? "Reconfigure 2FA"
                : "Set up 2FA"}
            </button>
          )}

          {setupData && (
            <div className="row g-4 align-items-center">
              <div className="col-12 col-sm-auto text-center">
                <div className="p-3 bg-white border rounded d-inline-block">
                  <QRCodeSVG value={setupData.optAuthUrl} size={168} />
                </div>
              </div>
              <div className="col">
                <p className="small text-muted-soft mb-2">
                  Scan this QR code with your authenticator app, or enter the
                  key manually:
                </p>
                <code className="d-block mb-3">{setupData.secret}</code>

                <form onSubmit={handleVerify} className="d-flex flex-wrap gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    className="form-control otp-input"
                    style={{ maxWidth: 160 }}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    required
                  />
                  <button
                    type="submit"
                    className="btn btn-brass"
                    disabled={verifying || code.length < 6}
                  >
                    {verifying ? "Verifying…" : "Verify & enable"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-ink"
                    onClick={() => {
                      setSetupData(null);
                      setCode("");
                    }}
                  >
                    Cancel
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
