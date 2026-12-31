import { useState } from "react";

import { useDashboardData } from "../hooks/useDashboardData";

import DashboardFilters from "../components/dashboard/DashboardFilters";
import KpiCards from "../components/dashboard/KpiCards";
import TopGames from "../components/dashboard/TopGames";
import TopPublishers from "../components/dashboard/TopPublishers";
import RegionalSalesChart from "../components/charts/RegionalSalesChart";
import SalesTrendsChart from "../components/charts/SalesTrendsChart";
import { GenrePlatformCharts, ReleaseTrendsChart } from "../components/charts/MarketCharts";
import ResearchAssistant from "../components/ai/ResearchAssistant";

export default function Overview() {
  const [filters, setFilters] = useState({
    genre: "",
    platform: "",
    publisher: "",
    year: "",
  });

  const { data, loading, error } = useDashboardData(filters);

  const {
    kpis,
    regionalSales,
    salesTrends,
    topGames,
    topPublishers,
  } = data;

  const resetFilters = () => {
    setFilters({
      genre: "",
      platform: "",
      publisher: "",
      year: "",
    });
  };

  const noResults = !loading && !error && kpis?.total_games === 0;

  return (
    <main className="dashboard-content">
      <header className="page-heading">
        <div>
          <span className="eyebrow">MARKET INTELLIGENCE</span>
          <h1>Gaming Market Overview</h1>
          <p>
            Explore global video game sales, trends, and market leaders.
          </p>
        </div>

        <span className="live-indicator">
          <span className="live-dot" />
          DATA CONNECTED
        </span>
      </header>

      <DashboardFilters
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
      />

      {error ? (
        <div className="page-status error">
          Unable to load dashboard data: {error}
        </div>
      ) : loading ? (
        <div className="page-status">
          Updating dashboard analytics...
        </div>
      ) : noResults ? (
        <section className="empty-state">
          <span className="empty-state-index">NO MATCHING RECORDS</span>
          <h2>No games found</h2>
          <p>
            There are no games matching your selected filters.
            Try changing your selections or reset all filters.
          </p>
          <button
            type="button"
            className="filter-reset empty-reset"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <>
          <section className="dashboard-section">
            <KpiCards kpis={kpis} />
          </section>

          <section className="chart-grid">
            <RegionalSalesChart regionalSales={regionalSales} />
            <SalesTrendsChart salesTrends={salesTrends} />
            <ReleaseTrendsChart salesTrends={salesTrends} />
          </section>

          <GenrePlatformCharts filters={filters} />

          <section className="leaderboard-grid">
            <TopGames games={topGames} />
            <TopPublishers publishers={topPublishers} />
          </section>
        </>
      )}

      <ResearchAssistant />
    </main>
  );
}