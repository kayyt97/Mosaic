import { useState, type FormEvent, type ReactNode } from "react";
import {
  ACCESS_PASSWORD_HASH,
  hashPassword,
  isAccessUnlocked,
  unlockAccess,
} from "../lib/accessGate";

type Props = {
  children: ReactNode;
};

export function AccessGate({ children }: Props) {
  const [unlocked, setUnlocked] = useState(() => isAccessUnlocked());
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (unlocked) return children;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const hashed = await hashPassword(password.trim());
      if (hashed !== ACCESS_PASSWORD_HASH) {
        setError("That password doesn’t match. Try again.");
        setBusy(false);
        return;
      }
      unlockAccess();
      setUnlocked(true);
    } catch {
      setError("Could not check the password in this browser.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="access-gate">
      <div className="access-gate-card panel stack">
        <span className="brand-mark" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
        <h1 style={{ margin: 0, fontFamily: "var(--font-display)" }}>Mosaic</h1>
        <p style={{ margin: 0, color: "var(--ink-soft)" }}>
          This shared link is password-protected for now. Enter the access password to
          continue. Mosaic will remember this device so you don’t need to type it every
          visit.
        </p>
        <form className="stack" onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="access-password">Access password</label>
            <input
              id="access-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "0.75rem 0.9rem",
                borderRadius: 12,
                border: "1.5px solid var(--line)",
              }}
            />
          </div>
          {error && (
            <p role="alert" style={{ margin: 0, color: "#9a3412" }}>
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Checking…" : "Continue"}
          </button>
        </form>
        <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--ink-soft)" }}>
          This is a light shared-link gate, not a clinical or account login.
        </p>
      </div>
    </div>
  );
}
