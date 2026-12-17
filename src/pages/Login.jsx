import React, { useEffect } from "react";
import { AlertCircle, ArrowLeft, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";
import "./Login.css";

function GoogleIcon() {
  return (
    <svg className="login-google-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export default function Login({ navigateToPage }) {
  const {
    loginWithGoogle,
    authActionLoading,
    error,
    clearError,
    isConfigured,
    configError,
    missingEnvVars,
  } = useAuth();

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  async function handleGoogleLogin() {
    const result = await loginWithGoogle();
    if (result?.ok) {
      navigateToPage("skills");
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <header className="login-topbar">
          <button type="button" className="logo" onClick={() => navigateToPage("home")}>
            <span className="logo-mark">S</span> SkillSphere
          </button>

          <div className="login-topbar-actions">
            <ThemeToggle showLabel />
            <button
              type="button"
              className="btn btn-light login-back-btn"
              onClick={() => navigateToPage("home")}
            >
              <ArrowLeft size={15} />
              Back to Home
            </button>
          </div>
        </header>

        <main className="login-main">
          <section className="login-card" aria-labelledby="login-heading">
            <div className="login-brand-header">
              <div className="login-brand-icon" aria-hidden="true">
                S
              </div>
              <h1 id="login-heading">Welcome to SkillSphere</h1>
              <p className="login-subtitle">
                Sign in to track your skills, build daily habits, log learning reflections, and
                forecast your goal completion.
              </p>
            </div>

            {!isConfigured && (
              <div className="login-alert" role="alert">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <p className="login-alert-title">Firebase Configuration Required</p>
                  <p className="login-alert-text">{configError}</p>
                  {missingEnvVars.length > 0 && (
                    <ul className="login-env-list">
                      {missingEnvVars.map((envKey) => (
                        <li key={envKey}>{envKey}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {isConfigured && error && (
              <div className="login-alert" role="alert">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
                <div>
                  <p className="login-alert-title">Sign-in Failed</p>
                  <p className="login-alert-text">{error}</p>
                </div>
              </div>
            )}

            <button
              type="button"
              className="login-google-btn"
              onClick={handleGoogleLogin}
              disabled={!isConfigured || authActionLoading}
              aria-busy={authActionLoading}
            >
              {authActionLoading ? (
                <>
                  <span className="login-spinner" aria-hidden="true" />
                  <span>Signing in with Google...</span>
                </>
              ) : (
                <>
                  <GoogleIcon />
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            <div className="login-security-note">
              <ShieldCheck size={17} className="login-security-icon" />
              <span>
                Authenticated securely with Google via Firebase Authentication. Your personal
                SkillSphere workspace is stored separately for your account in this browser.
              </span>
            </div>

            <div className="login-card-footer">
              <button
                type="button"
                className="login-text-link"
                onClick={() => navigateToPage("home")}
              >
                <ArrowLeft size={15} />
                Return to landing page
              </button>
              <span className="small muted">Personal learning dashboard</span>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
