import { useState } from "react";
import Overview from "./pages/Overview";
import GameExplorer from "./pages/GameExplorer";
import CompareGames from "./pages/CompareGames";
import RegionalInsights from "./pages/RegionalInsights";
import SalesPrediction from "./pages/SalesPrediction";
import ResearchAssistant from "./components/ai/ResearchAssistant";
import "./App.css";

const navigation = [
  {
    section: "WORKSPACE",
    items: [
      { id: "overview", icon: "◈", label: "Overview" },
      { id: "games", icon: "▦", label: "Game Explorer" },
      { id: "comparison", icon: "⇄", label: "Compare Games" },
      { id: "regions", icon: "◎", label: "Regional Insights" },
    ],
  },
  {
    section: "INTELLIGENCE",
    items: [
      { id: "prediction", icon: "⌁", label: "Sales Prediction" },
      { id: "assistant", icon: "✳", label: "AI Research Assistant" },
    ],
  },
];

const pageTitles = {
  overview: "Overview",
  games: "Game Explorer",
  comparison: "Compare Games",
  regions: "Regional Insights",
  prediction: "Sales Prediction",
  assistant: "AI Research Assistant",
};

function App() {
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("gamescope-theme");

    return ["crimson", "inferno", "pastel"].includes(savedTheme)
      ? savedTheme
      : "crimson";
  });

  const [activePage, setActivePage] = useState("overview");

  const handleThemeChange = (event) => {
    const selectedTheme = event.target.value;
    setTheme(selectedTheme);
    localStorage.setItem("gamescope-theme", selectedTheme);
  };

  const renderPage = () => {
    switch (activePage) {
      case "games":
        return <GameExplorer />;
      case "comparison":
        return <CompareGames />;
      case "regions":
        return <RegionalInsights />;
      case "prediction":
        return <SalesPrediction />;
      case "assistant":
        return (
          <main className="dashboard-content">
            <header className="page-heading">
              <div>
                <span className="eyebrow">INTELLIGENCE</span>
                <h1>AI Research Assistant</h1>
                <p>
                  Ask questions about video game sales, market trends,
                  and the GameScope dataset.
                </p>
              </div>
              <span className="live-indicator">
                <span className="live-dot" />
                AI CONNECTED
              </span>
            </header>
            <ResearchAssistant />
          </main>
        );
      case "overview":
      default:
        return <Overview />;
    }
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

        {navigation.map((group) => (
          <div className="nav-section" key={group.section}>
            <span className="nav-label">{group.section}</span>

            <nav className="sidebar-nav">
              {group.items.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`nav-link ${
                    activePage === item.id ? "active" : ""
                  }`}
                  onClick={() => setActivePage(item.id)}
                  aria-current={activePage === item.id ? "page" : undefined}
                  title={item.label}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
        ))}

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
            <strong>{pageTitles[activePage]}</strong>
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

        {renderPage()}
      </div>
    </div>
  );
}

export default App;