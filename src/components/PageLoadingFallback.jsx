import React from "react";

export default function PageLoadingFallback({ message = "Loading page...", fullScreen = false }) {
  return (
    <div
      className="auth-loading-screen"
      style={fullScreen ? undefined : { minHeight: "60vh", background: "transparent" }}
      role="status"
      aria-live="polite"
    >
      <div className="auth-loading-card">
        <div className="auth-loading-spinner" aria-hidden="true" />
        <p>{message}</p>
      </div>
    </div>
  );
}
