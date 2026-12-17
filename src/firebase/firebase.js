import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const envConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const ENV_KEY_MAP = {
  apiKey: "VITE_FIREBASE_API_KEY",
  authDomain: "VITE_FIREBASE_AUTH_DOMAIN",
  projectId: "VITE_FIREBASE_PROJECT_ID",
  storageBucket: "VITE_FIREBASE_STORAGE_BUCKET",
  messagingSenderId: "VITE_FIREBASE_MESSAGING_SENDER_ID",
  appId: "VITE_FIREBASE_APP_ID",
};

function isMissingOrPlaceholder(value) {
  if (typeof value !== "string") return true;
  const trimmed = value.trim();
  const normalized = trimmed.toLowerCase();
  return (
    !trimmed ||
    normalized.startsWith("your_") ||
    normalized === "actual_value" ||
    (trimmed.startsWith("<") && trimmed.endsWith(">"))
  );
}

const missingEnvVars = Object.entries(envConfig)
  .filter(([, value]) => isMissingOrPlaceholder(value))
  .map(([key]) => ENV_KEY_MAP[key]);

let app = null;
let auth = null;
let firebaseConfigError = null;

if (missingEnvVars.length > 0) {
  firebaseConfigError =
    `Firebase is not configured yet. Missing or placeholder environment variable(s): ` +
    `${missingEnvVars.join(", ")}. Copy .env.example to .env.local, add your Firebase Web App ` +
    `credentials, and restart the Vite dev server.`;
} else {
  const firebaseConfig = {
    apiKey: envConfig.apiKey.trim(),
    authDomain: envConfig.authDomain.trim(),
    projectId: envConfig.projectId.trim(),
    storageBucket: envConfig.storageBucket.trim(),
    messagingSenderId: envConfig.messagingSenderId.trim(),
    appId: envConfig.appId.trim(),
  };

  try {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
  } catch (error) {
    app = null;
    auth = null;
    firebaseConfigError =
      error?.message ||
      "Failed to initialize Firebase Authentication. Verify your .env.local values.";
  }
}

const isFirebaseConfigured = Boolean(app && auth && !firebaseConfigError);

export { app, auth, isFirebaseConfigured, firebaseConfigError, missingEnvVars };
