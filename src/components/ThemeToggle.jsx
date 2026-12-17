import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle({ showLabel = false, className = "" }) {
  const { isDark, toggleTheme } = useTheme();

  const label = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";
  const textLabel = isDark ? "Light Mode" : "Dark Mode";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`theme-toggle-btn ${showLabel ? "theme-toggle-with-label" : ""} ${className}`.trim()}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
    >
      <span className="theme-toggle-icon" aria-hidden="true">
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </span>
      {showLabel && <span className="theme-toggle-label">{textLabel}</span>}
    </button>
  );
}
