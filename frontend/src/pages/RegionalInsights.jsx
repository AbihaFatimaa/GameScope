import { useEffect, useState } from "react";
import { api } from "../services/api";

const regionNames = ["North America", "Europe", "Japan", "Other"];

function formatSales(value) {
  return Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function RegionalInsights() {
  const [regionalSales, setRegionalSales] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadRegionalData() {
      setLoading(true);
      setError("");

      try {
        const [sales, genrePreferences] = await Promise.all([
          api.getRegionalSales(),
          api.getRegionalPreferences(),
        ]);

        if (active) {
          setRegionalSales(sales);
          setPreferences(genrePreferences);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load regional insights.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRegionalData();

    return () => {
      active = false;
    };
  }, []);

  const totalSales = regionalSales
    ? Object.values(regionalSales).reduce(
        (sum, value) => sum + Number(value || 0),
        0
      )
    : 0;

  const largestRegion = regionalSales
    ? Object.entries(regionalSales).sort((a, b) => b[1] - a[1])[0]
    : null;

  return (
    <main className="dashboard-content feature-page">
      <header className="page-heading">
        <div>
          <span className="eyebrow">MARKET INTELLIGENCE</span>
          <h1>Regional Insights</h1>
          <p>
            Explore regional video game sales and compare genre preferences
            across markets.
          </p>
        </div>
        <span className="live-indicator">
          <span className="live-dot" />
          DATA CONNECTED
        </span>
      </header>

      {error && <div className="page-status error">{error}</div>}

      {loading ? (
        <div className="page-status">Loading regional analytics...</div>
      ) : regionalSales && preferences ? (
        <>
          <section className="regional-summary-grid">
            <article className="regional-summary-card">
              <span className="eyebrow">TOTAL REGIONAL SALES</span>
              <h2>{formatSales(totalSales)}</h2>
              <p>Million units across all four regions</p>
            </article>

            <article className="regional-summary-card">
              <span className="eyebrow">LARGEST MARKET</span>
              <h2>{largestRegion?.[0] || "—"}</h2>
              <p>
                {largestRegion
                  ? `${formatSales(largestRegion[1])} million units`
                  : "No data available"}
              </p>
            </article>
          </section>

          <section className="feature-panel">
            <div className="section-heading">
              <div>
                <span className="eyebrow">REGIONAL DISTRIBUTION</span>
                <h2>Sales by region</h2>
              </div>
              <span className="unit-label">Million units</span>
            </div>

            <div className="regional-bars">
              {regionNames.map((region) => {
                const value = Number(regionalSales[region] || 0);
                const percentage =
                  totalSales > 0 ? (value / totalSales) * 100 : 0;

                return (
                  <div className="regional-bar-item" key={region}>
                    <div className="regional-bar-label">
                      <strong>{region}</strong>
                      <span>{formatSales(value)} M</span>
                    </div>
                    <div className="regional-bar-track">
                      <div
                        className="regional-bar-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="regional-percentage">
                      {percentage.toFixed(1)}% of regional sales
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="feature-panel">
            <div className="section-heading">
              <div>
                <span className="eyebrow">GENRE PREFERENCES</span>
                <h2>Top genres in each region</h2>
              </div>
              <span className="unit-label">Million units</span>
            </div>

            <div className="regional-preference-grid">
              {regionNames.map((region) => {
                const genres = preferences[region] || [];
                const topGenres = genres.slice(0, 5);
                const maximum = Math.max(
                  ...topGenres.map((item) => Number(item.sales || 0)),
                  1
                );

                return (
                  <article className="preference-card" key={region}>
                    <h3>{region}</h3>

                    {topGenres.length ? (
                      <div className="preference-list">
                        {topGenres.map((item, index) => (
                          <div className="preference-item" key={item.genre}>
                            <div className="preference-item-heading">
                              <span>
                                <strong>{index + 1}.</strong> {item.genre}
                              </span>
                              <strong>{formatSales(item.sales)}</strong>
                            </div>
                            <div className="preference-track">
                              <div
                                className="preference-fill"
                                style={{
                                  width: `${
                                    (Number(item.sales || 0) / maximum) * 100
                                  }%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="muted-label">No genre data available.</p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          <p className="data-note">
            Regional figures represent historical sales in the dataset.
            They describe recorded market performance, not current market
            share or future demand.
          </p>
        </>
      ) : (
        <div className="empty-state">
          <h2>No regional data available</h2>
          <p>The API returned no regional analytics.</p>
        </div>
      )}
    </main>
  );
}