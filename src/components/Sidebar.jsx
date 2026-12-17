import React, { useEffect, useState } from "react";
import { LogOut, Sparkles } from "lucide-react";
import { useApp } from "../AppContext";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

const links = [
  { id: "skills", label: "Skills", icon: "📚" },
  { id: "habits", label: "Habits", icon: "✅" },
  { id: "progress", label: "Progress", icon: "📈" },
  {
    id: "goalPredictor",
    label: "Goal Predictor",
    icon: <Sparkles size={16} style={{ display: "inline-block", verticalAlign: "-2px" }} />,
  },
];

function Sidebar({ open, onClose, currentPage, navigateToPage }) {
  const { data } = useApp();
  const { user, logout, authActionLoading } = useAuth();
  const [avatarError, setAvatarError] = useState(false);

  const displayName = user?.displayName || data?.profile?.name || "Learner";
  const email = user?.email || data?.profile?.email || "";
  const photoURL = user?.photoURL || "";
  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || "S";

  useEffect(() => {
    setAvatarError(false);
  }, [photoURL]);

  const handleNavigate = (page) => {
    if (navigateToPage) {
      navigateToPage(page);
    }
    if (onClose) {
      onClose();
    }
  };

  const handleLogout = async () => {
    await logout();
    if (onClose) {
      onClose();
    }
    if (navigateToPage) {
      navigateToPage("home");
    }
  };

  return (
    <aside className={open ? "sidebar sidebar-open" : "sidebar"}>
      <button type="button" className="logo" onClick={() => handleNavigate("home")}>
        <span className="logo-mark">S</span> SkillSphere
      </button>

      <nav className="side-nav">
        {links.map((link) => (
          <button
            key={link.id}
            type="button"
            onClick={() => handleNavigate(link.id)}
            className={currentPage === link.id ? "side-link side-link-active" : "side-link"}
          >
            <span>{link.icon}</span> {link.label}
          </button>
        ))}
      </nav>

      <div className="side-footer">
        <ThemeToggle showLabel className="side-theme-toggle" />

        <div className="side-user">
          {photoURL && !avatarError ? (
            <img
              src={photoURL}
              alt={displayName}
              className="avatar-img"
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
            />
          ) : (
            <div className="avatar" aria-hidden="true">
              {avatarInitial}
            </div>
          )}
          <div className="side-user-info">
            <p className="side-user-name" title={displayName}>
              {displayName}
            </p>
            <p className="side-user-sub" title={email || "Learning every day"}>
              {email || "Learning every day"}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-light side-logout-btn"
          onClick={handleLogout}
          disabled={authActionLoading}
        >
          <LogOut size={15} />
          <span>{authActionLoading ? "Logging out..." : "Log out"}</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
