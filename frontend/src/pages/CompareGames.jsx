import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const regions = ["North America", "Europe", "Japan", "Other"];
const MAX_SUGGESTIONS = 30;

function formatSales(value) {
  return Number(value || 0).toFixed(2);
}

// Searchable dropdown for dataset game titles


function GameDropdown({ id, label, value, options, popularGames, onChange }) {
  const [isOpen, setIsOpen] = useState(false);

  // Convert backend popularity objects into a title-to-sales lookup.
  const salesLookup = useMemo(() => {
    return new Map(
      popularGames.map((game) => [
        game.Name,
        Number(game.Global_Sales || 0),
      ])
    );
  }, [popularGames]);

  // Empty search: show the most popular titles first.
  // Typed search: search every title in the dataset.
  const filteredOptions = useMemo(() => {
    const search = value.trim().toLowerCase();

    if (!search) {
      return popularGames
        .slice()
        .sort(
          (a, b) =>
            Number(b.Global_Sales || 0) - Number(a.Global_Sales || 0)
        )
        .slice(0, MAX_SUGGESTIONS)
        .map((game) => game.Name);
    }

    return options
      .filter(
        (title) =>
          typeof title === "string" &&
          title.toLowerCase().includes(search)
      )
      .sort((a, b) => {
        const salesDifference =
          (salesLookup.get(b) || 0) - (salesLookup.get(a) || 0);

        return salesDifference !== 0
          ? salesDifference
          : a.localeCompare(b);
      })
      .slice(0, MAX_SUGGESTIONS);
  }, [options, popularGames, salesLookup, value]);

  return (
    <div className="game-select">
      <label htmlFor={id}>{label}</label>

      <input
        id={id}
        type="text"
        value={value}
        placeholder="Choose a popular game or search..."
        autoComplete="off"
        onFocus={() => setIsOpen(true)}
        onClick={() => setIsOpen(true)}
        onChange={(event) => {
          onChange(event.target.value);
          setIsOpen(true);
        }}
        onBlur={() => setIsOpen(false)}
        aria-expanded={isOpen}
        aria-autocomplete="list"
        role="combobox"
      />

      {isOpen && (
        <div className="game-select-menu">
          {filteredOptions.length > 0 ? (
            <>
              {!value.trim() && (
                <div className="game-select-meta">
                  TOP GAMES BY GLOBAL SALES
                </div>
              )}

              {filteredOptions.map((title) => (
                <button
                  type="button"
                  className="game-select-option"
                  key={title}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onChange(title);
                    setIsOpen(false);
                  }}
                >
                  <span>{title}</span>

                  <span className="game-option-sales">
                    {salesLookup.has(title)
                      ? `${salesLookup.get(title).toFixed(2)}M`
                      : ""}
                  </span>
                </button>
              ))}

              <div className="game-select-meta">
                {value.trim()
                  ? "Search results from the full dataset"
                  : "Type to search for another game"}
              </div>
            </>
          ) : (
            <div className="game-select-empty">
              No matching game titles found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}


export default function CompareGames() {
  const [gameNames, setGameNames] = useState(["", ""]);
  const [gameTitles, setGameTitles] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [popularGames, setPopularGames] = useState([]);

  useEffect(() => {
    let isMounted = true;

    async function loadGameTitles() {
      try {
        const result = await api.getFilterOptions();

        if (isMounted) {
          setGameTitles(result.game_titles || []);
          setPopularGames(result.popular_games || []);
          if (!result.game_titles?.length) {
            setError(
              "Game title options were not returned. Check the backend filter-options endpoint."
            );
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load game titles.");
        }
      } finally {
        if (isMounted) {
          setOptionsLoading(false);
        }
      }
    }

    loadGameTitles();

    return () => {
      isMounted = false;
    };
  }, []);

  const updateGame = (index, value) => {
    setGameNames((previous) =>
      previous.map((name, i) => (i === index ? value : name))
    );
  };

  const addGame = () => {
    if (gameNames.length < 4) {
      setGameNames((previous) => [...previous, ""]);
    }
  };

  const removeGame = (index) => {
    if (gameNames.length > 2) {
      setGameNames((previous) =>
        previous.filter((_, i) => i !== index)
      );
    }
  };

  const handleCompare = async (event) => {
    event.preventDefault();

    const names = gameNames.map((name) => name.trim()).filter(Boolean);

    if (names.length < 2) {
      setError("Select or enter at least two game titles.");
      return;
    }

    if (new Set(names.map((name) => name.toLowerCase())).size !== names.length) {
      setError("Please select different game titles.");
      return;
    }

    setLoading(true);
    setError("");
    setComparison(null);

    try {
      const result = await api.compareGames(names);
      setComparison(result);
    } catch (err) {
      setError(err.message || "Unable to compare games.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="dashboard-content feature-page">
      <header className="page-heading">
        <div>
          <span className="eyebrow">MARKET INTELLIGENCE</span>
          <h1>Compare Games</h1>
          <p>
            Compare global performance, regional sales, and release
            information across video game titles.
          </p>
        </div>
        <span className="live-indicator">
          <span className="live-dot" />
          DATA CONNECTED
        </span>
      </header>

      <section className="feature-panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">TITLE SELECTION</span>
            <h2>Select games to compare</h2>
          </div>
          <span className="feature-count">{gameNames.length} / 4</span>
        </div>

        <p className="panel-description">
          Choose titles from the dataset. You can compare between two and
          four games.
        </p>

        {optionsLoading && (
          <p className="page-status">Loading available game titles...</p>
        )}

        <form onSubmit={handleCompare}>
          <div className="comparison-inputs">
            {gameNames.map((name, index) => (
              <div className="comparison-input-row" key={index}>
                <GameDropdown
                    id={`compare-game-${index}`}
                    label={`Game ${index + 1}`}
                    value={name}
                    options={gameTitles}
                    popularGames={popularGames}
                    onChange={(value) => updateGame(index, value)}
                    />

                {gameNames.length > 2 && (
                  <button
                    type="button"
                    className="secondary-button remove-button"
                    onClick={() => removeGame(index)}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="feature-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={addGame}
              disabled={gameNames.length >= 4}
            >
              + Add another game
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={loading || optionsLoading}
            >
              {loading ? "Comparing..." : "Compare games"}
            </button>
          </div>
        </form>

        {error && <div className="page-status error">{error}</div>}
      </section>

      {comparison && (
        <>
          {comparison.not_found?.length > 0 && (
            <div className="page-status error">
              No exact dataset match for: {comparison.not_found.join(", ")}.
              Check the spelling and try again.
            </div>
          )}

          {comparison.comparisons?.length > 0 && (
            <>
              <section className="feature-panel">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">GLOBAL PERFORMANCE</span>
                    <h2>Sales comparison</h2>
                  </div>
                  <span className="unit-label">Million units</span>
                </div>

                <div className="comparison-cards">
                  {comparison.comparisons.map((game) => (
                    <article className="comparison-card" key={game.name}>
                      <span className="eyebrow">GAME TITLE</span>
                      <h3>{game.name}</h3>
                      <strong className="comparison-sales">
                        {formatSales(game.total_global_sales)}
                      </strong>
                      <span className="muted-label">Global sales</span>

                      <div className="comparison-details">
                        <p>
                          <strong>Genres:</strong>{" "}
                          {game.genres?.join(", ") || "—"}
                        </p>
                        <p>
                          <strong>Platforms:</strong>{" "}
                          {game.platforms?.join(", ") || "—"}
                        </p>
                        <p>
                          <strong>Release years:</strong>{" "}
                          {game.release_years?.join(", ") || "—"}
                        </p>
                        <p>
                          <strong>Publishers:</strong>{" "}
                          {game.publishers?.join(", ") || "—"}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section className="feature-panel">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">REGIONAL PERFORMANCE</span>
                    <h2>Where did they sell?</h2>
                  </div>
                  <span className="unit-label">Million units</span>
                </div>

                <div className="table-wrapper">
                  <table className="feature-table">
                    <thead>
                      <tr>
                        <th>Game</th>
                        {regions.map((region) => (
                          <th key={region}>{region}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {comparison.comparisons.map((game) => (
                        <tr key={game.name}>
                          <td className="game-name">{game.name}</td>
                          {regions.map((region) => (
                            <td key={region}>
                              {formatSales(game.regional_sales?.[region])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="feature-panel">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">RELEASE BREAKDOWN</span>
                    <h2>Sales by platform release</h2>
                  </div>
                </div>

                {comparison.comparisons.map((game) => (
                  <div className="release-group" key={game.name}>
                    <h3>{game.name}</h3>
                    {game.platform_releases?.length ? (
                      <div className="table-wrapper">
                        <table className="feature-table">
                          <thead>
                            <tr>
                              <th>Platform</th>
                              <th>Year</th>
                              <th>Global</th>
                              <th>North America</th>
                              <th>Europe</th>
                              <th>Japan</th>
                              <th>Other</th>
                            </tr>
                          </thead>
                          <tbody>
                            {game.platform_releases.map((release, index) => (
                              <tr key={`${release.Platform}-${index}`}>
                                <td>{release.Platform || "—"}</td>
                                <td>{release.Year_of_Release ?? "—"}</td>
                                <td>{formatSales(release.Global_Sales)}</td>
                                <td>{formatSales(release.NA_Sales)}</td>
                                <td>{formatSales(release.EU_Sales)}</td>
                                <td>{formatSales(release.JP_Sales)}</td>
                                <td>{formatSales(release.Other_Sales)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="muted-label">
                        No release details available.
                      </p>
                    )}
                  </div>
                ))}
              </section>
            </>
          )}
        </>
      )}
    </main>
  );
}