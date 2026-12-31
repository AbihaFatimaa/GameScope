import { useEffect, useState } from "react";
import { api } from "../services/api";

// Must match the backend address used in services/api.
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const PAGE_SIZE = 20;
const emptyFilters = { search: "", genre: "", platform: "", publisher: "", year: "" };
const filterFields = [
  ["genre", "Genre", "genres"],
  ["platform", "Platform", "platforms"],
  ["publisher", "Publisher", "publishers"],
  ["year", "Release year", "years"],
];
const salesColumns = ["NA_Sales", "EU_Sales", "JP_Sales", "Other_Sales", "Global_Sales"];

export default function GameExplorer() {
  const [filters, setFilters] = useState(emptyFilters);
  const [offset, setOffset] = useState(0);
  const [options, setOptions] = useState({});
  const [data, setData] = useState({ results: [], total_results: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getFilterOptions()
      .then(setOptions)
      .catch((err) => setError(`Could not load filters: ${err.message}`));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    // Short delay so typing does not send a request per keystroke.
    const timer = setTimeout(async () => {
      const params = new URLSearchParams({ limit: PAGE_SIZE, offset });
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });

      try {
        const response = await fetch(`${API_URL}/analytics/games?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        setData(await response.json());
        setLoading(false);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(`Could not load games: ${err.message}`);
        setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [filters, offset]);

  const update = (key, value) => {
    setFilters((previous) => ({ ...previous, [key]: value }));
    setOffset(0);
  };

  const total = data.total_results;
  const page = Math.floor(offset / PAGE_SIZE) + 1;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <main className="dashboard-content game-explorer">
      <header className="page-heading">
        <div>
          <span className="eyebrow">MARKET INTELLIGENCE</span>
          <h1>Game Explorer</h1>
          <p>Search and filter every game record. Sales are in million units.</p>
        </div>
      </header>

      <section className="explorer-controls">
        <div className="explorer-search">
          <label htmlFor="explorer-search">Game title</label>
          <input
            id="explorer-search"
            type="search"
            value={filters.search}
            placeholder="Search by title..."
            onChange={(event) => update("search", event.target.value)}
          />
        </div>

        <div className="explorer-filters">
          {filterFields.map(([key, label, listName]) => (
            <div key={key}>
              <label htmlFor={`explorer-${key}`}>{label}</label>
              <select
                id={`explorer-${key}`}
                value={filters[key]}
                onChange={(event) => update(key, event.target.value)}
              >
                <option value="">All</option>
                {(options[listName] || []).map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="filter-reset"
          onClick={() => {
            setFilters(emptyFilters);
            setOffset(0);
          }}
        >
          Reset filters
        </button>
      </section>

      {error && <div className="page-status error">{error}</div>}

      <section className="explorer-table-section">
        <div className="explorer-table-heading">
          <h2>Games</h2>
          <span className="explorer-count">
            {loading ? "Loading..." : `${total.toLocaleString()} records`}
          </span>
        </div>

        <div className="explorer-table-wrapper">
          <table className="explorer-table">
            <thead>
              <tr>
                {["Title", "Platform", "Year", "Genre", "Publisher", "Rating",
                  "North America", "Europe", "Japan", "Other", "Global"].map((name) => (
                  <th key={name}>{name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.results.map((game, index) => (
                <tr key={`${game.Name}-${game.Platform}-${offset + index}`}>
                  <td className="game-name">{game.Name ?? "—"}</td>
                  <td>{game.Platform ?? "—"}</td>
                  <td>{game.Year_of_Release ? Math.trunc(game.Year_of_Release) : "—"}</td>
                  <td>{game.Genre ?? "—"}</td>
                  <td>{game.Publisher ?? "—"}</td>
                  <td>{game.Rating ?? "—"}</td>
                  {salesColumns.map((column) => (
                    <td className="sales-value" key={column}>
                      {Number(game[column] || 0).toFixed(2)}
                    </td>
                  ))}
                </tr>
              ))}
              {!loading && !error && data.results.length === 0 && (
                <tr>
                  <td colSpan={11}>No games match. Change or reset the filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="explorer-pagination">
          <span>Page {page} of {pages}</span>
          <div>
            <button
              type="button"
              disabled={loading || offset === 0}
              onClick={() => setOffset(offset - PAGE_SIZE)}
            >
              Previous
            </button>
            <button
              type="button"
              disabled={loading || offset + PAGE_SIZE >= total}
              onClick={() => setOffset(offset + PAGE_SIZE)}
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}