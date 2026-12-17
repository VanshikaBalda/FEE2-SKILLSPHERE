import React, { useState } from "react";
import Sidebar from "./Sidebar";
import ThemeToggle from "./ThemeToggle";

function Layout({ children, currentPage, navigateToPage }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="layout">
      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        currentPage={currentPage}
        navigateToPage={navigateToPage}
      />

      {menuOpen && <div className="overlay" onClick={() => setMenuOpen(false)}></div>}

      <div className="main">
        <div className="mobile-topbar">
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>
            ☰ Menu
          </button>
          <ThemeToggle />
        </div>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}

export default Layout;
