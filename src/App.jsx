import React, { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { AppProvider, useApp } from "./AppContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import Layout from "./components/Layout";
import PageLoadingFallback from "./components/PageLoadingFallback";

const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Skills = lazy(() => import("./pages/Skills"));
const Habits = lazy(() => import("./pages/Habits"));
const Progress = lazy(() => import("./pages/Progress"));
const GoalPredictor = lazy(() => import("./pages/GoalPredictor"));
import "./pages/Login.css";






const PUBLIC_PAGES = new Set(["home", "login"]);
const PROTECTED_PAGES = new Set(["skills", "habits", "progress", "goalPredictor"]);
const VALID_PAGES = new Set([...PUBLIC_PAGES, ...PROTECTED_PAGES]);
const PAGE_STORAGE_KEY = "skillsphere_current_page";

function getInitialPage() {
  try {
    const savedPage = sessionStorage.getItem(PAGE_STORAGE_KEY);
    if (savedPage && VALID_PAGES.has(savedPage)) {
      return savedPage;
    }
  } catch {
    // Ignore sessionStorage errors
  }

  return "home";
}

function persistPage(page) {
  try {
    sessionStorage.setItem(PAGE_STORAGE_KEY, page);
  } catch {
    // Ignore sessionStorage errors
  }
}

function AuthLoadingScreen({ message = "Verifying your SkillSphere session..." }) {
  return (
    <div className="auth-loading-screen" role="status" aria-live="polite">
      <div className="auth-loading-card">
        <div className="logo">
          <span className="logo-mark">S</span> SkillSphere
        </div>
        <div className="auth-loading-spinner" aria-hidden="true" />
        <p>{message}</p>
      </div>
    </div>
  );
}

function AppContent() {
  const { user, loading: authLoading } = useAuth();
  const { isUserDataReady } = useApp();
  const [currentPage, setCurrentPage] = useState(getInitialPage);

  // Derive the safe page synchronously so protected content never flashes before auth resolves
  let effectivePage = VALID_PAGES.has(currentPage) ? currentPage : "home";

  if (!authLoading) {
    if (!user && PROTECTED_PAGES.has(effectivePage)) {
      effectivePage = "login";
    } else if (user && effectivePage === "login") {
      effectivePage = "skills";
    }
  }

  useEffect(() => {
    if (authLoading) return;

    if (effectivePage !== currentPage) {
      setCurrentPage(effectivePage);
    }
    persistPage(effectivePage);
  }, [authLoading, currentPage, effectivePage]);

  const navigateToPage = useCallback(
    (targetPage) => {
      const normalized = VALID_PAGES.has(targetPage) ? targetPage : "home";

      if (!user && PROTECTED_PAGES.has(normalized)) {
        setCurrentPage("login");
        persistPage("login");
        return;
      }

      if (user && normalized === "login") {
        setCurrentPage("skills");
        persistPage("skills");
        return;
      }

      setCurrentPage(normalized);
      persistPage(normalized);
    },
    [user],
  );

  if (authLoading) {
    return <AuthLoadingScreen />;
  }

  if (user && PROTECTED_PAGES.has(effectivePage) && !isUserDataReady) {
    return <AuthLoadingScreen message="Loading your personal workspace..." />;
  }

  if (effectivePage === "home") {
    return (
      <Suspense fallback={<PageLoadingFallback fullScreen />}>
        <Home navigateToPage={navigateToPage} />
      </Suspense>
    );
  }

  if (effectivePage === "login") {
    return (
      <Suspense fallback={<PageLoadingFallback fullScreen />}>
        <Login navigateToPage={navigateToPage} />
      </Suspense>
    );
  }

  let page;

  if (effectivePage === "skills") {
    page = <Skills />;
  } else if (effectivePage === "habits") {
    page = <Habits />;
  } else if (effectivePage === "progress") {
    page = <Progress />;
  } else if (effectivePage === "goalPredictor") {
    page = <GoalPredictor />;
  } else {
    page = <Skills />;
  }

  return (
    <Layout currentPage={effectivePage} navigateToPage={navigateToPage}>
      <Suspense fallback={<PageLoadingFallback />}>{page}</Suspense>
    </Layout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
