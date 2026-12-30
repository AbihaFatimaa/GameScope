
import { useState } from "react";
import Overview from "./pages/Overview";
import "./App.css";

function App() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("gamescope-theme");

    return ["crimson", "inferno", "pastel"].includes(savedTheme)
      ? savedTheme
      : "crimson";
  });

  const handleThemeChange = (event) => {
    const selectedTheme = event.target.value;
    setTheme(selectedTheme);
    localStorage.setItem("gamescope-theme", selectedTheme);
  };

  return (
    <div className="app-shell" data-theme={theme}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">G</div>
          <div>
            <h2>GameScope</h2>
            <span>MARKET INTELLIGENCE</span>
          </div>
        </div>

        <div className="nav-section">
          <span className="nav-label">WORKSPACE</span>
          <nav className="sidebar-nav">
            <a href="#overview" className="nav-link active">
              <span>◈</span> Overview
            </a>
            <a href="#games" className="nav-link">
              <span>▦</span> Game Explorer
            </a>
            <a href="#comparison" className="nav-link">
              <span>⇄</span> Compare Games
            </a>
            <a href="#regions" className="nav-link">
              <span>◎</span> Regional Insights
            </a>
          </nav>
        </div>

        <div className="nav-section">
          <span className="nav-label">INTELLIGENCE</span>
          <nav className="sidebar-nav">
            <a href="#prediction" className="nav-link">
              <span>⌁</span> Sales Prediction
            </a>
            <a href="#assistant" className="nav-link">
              <span>✳</span> AI Research Assistant
            </a>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="status-indicator" />
          <div>
            <strong>System Operational</strong>
            <span>GameScope Analytics</span>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>Overview</strong>
          </div>

          <div className="topbar-right">
           

            <select
              className="theme-select"
              value={theme}
              onChange={handleThemeChange}
              aria-label="Choose dashboard theme"
            >
              <option value="crimson">Obsidian Crimson</option>
              <option value="inferno">Inferno</option>
              <option value="pastel">Pastel Aurora</option>
            </select>

            <div className="profile-mark">GS</div>
          </div>
        </header>

        <Overview />
      </div>
    </div>
  );
}

export default App;
