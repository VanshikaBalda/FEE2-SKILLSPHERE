import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import {
  auth,
  firebaseConfigError,
  isFirebaseConfigured,
  missingEnvVars,
} from "../firebase/firebase";

const AuthContext = createContext(null);

function getReadableAuthError(error) {
  const code = error?.code || "";

  switch (code) {
    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled because the popup window was closed. Please try again.";
    case "auth/cancelled-popup-request":
      return "Another sign-in popup was opened. Please complete sign-in in the active window.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.";
    case "auth/network-request-failed":
      return "Network error while contacting Google Sign-In. Please check your internet connection and try again.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized for Firebase Authentication. Add localhost (or your host) to Firebase Console → Authentication → Settings → Authorized domains.";
    case "auth/operation-not-allowed":
      return "Google Sign-In is not enabled for this Firebase project. Enable Google under Firebase Console → Authentication → Sign-in method.";
    case "auth/invalid-api-key":
    case "auth/app-deleted":
    case "auth/configuration-not-found":
      return "Firebase configuration is invalid or incomplete. Check your .env.local Firebase keys and restart the dev server.";
    case "auth/user-disabled":
      return "This Google account has been disabled in Firebase Authentication.";
    default:
      return error?.message || "Unable to sign in with Google right now. Please try again.";
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [authActionLoading, setAuthActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const loginInFlightRef = useRef(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setUser(null);
      setLoading(false);
      return undefined;
    }

    let isMounted = true;

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        if (!isMounted) return;
        setUser(firebaseUser);
        setLoading(false);
      },
      (authError) => {
        if (!isMounted) return;
        setError(getReadableAuthError(authError));
        setLoading(false);
      },
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth) {
      const message =
        firebaseConfigError || "Firebase Authentication is not configured in this environment.";
      setError(message);
      return { ok: false, error: message };
    }

    if (loginInFlightRef.current) {
      return { ok: false, error: null };
    }

    loginInFlightRef.current = true;
    setAuthActionLoading(true);
    setError(null);

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      setUser(result.user);
      return { ok: true, user: result.user };
    } catch (err) {
      const message = getReadableAuthError(err);
      setError(message);
      return { ok: false, error: message };
    } finally {
      loginInFlightRef.current = false;
      setAuthActionLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setError(null);

    if (!isFirebaseConfigured || !auth) {
      setUser(null);
      return { ok: true };
    }

    setAuthActionLoading(true);

    try {
      await signOut(auth);
      setUser(null);
      return { ok: true };
    } catch (err) {
      const message = getReadableAuthError(err);
      setError(message);
      return { ok: false, error: message };
    } finally {
      setAuthActionLoading(false);
    }
  }, []);

  const value = {
    user,
    loading,
    authActionLoading,
    error,
    clearError,
    isConfigured: isFirebaseConfigured,
    configError: firebaseConfigError,
    missingEnvVars,
    loginWithGoogle,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
