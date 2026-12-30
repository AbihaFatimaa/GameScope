import { useDashboardData } from "../hooks/useDashboardData";
import KpiCards from "../components/dashboard/KpiCards";
import TopGames from "../components/dashboard/TopGames";
import TopPublishers from "../components/dashboard/TopPublishers";
import RegionalSalesChart from "../components/charts/RegionalSalesChart";
import SalesTrendsChart from "../components/charts/SalesTrendsChart";

export default function Overview() {
  const { data, loading, error } = useDashboardData();

  const {
    kpis,
    regionalSales,
    salesTrends,
    topGames,
    topPublishers,
  } = data;

  if (loading) {
    return <div className="page-status">Loading GameScope analytics...</div>;
  }

  if (error) {
    return (
      <div className="page-status error">
        Unable to load dashboard data: {error}
      </div>
    );
  }

  return (
    <main className="dashboard-content">
      <header className="page-heading">
        <div>
          <span className="eyebrow">MARKET INTELLIGENCE</span>
          <h1>Gaming Market Overview</h1>
          <p>Explore global video game sales, trends, and market leaders.</p>
        </div>
        <span className="live-indicator">
          <span className="live-dot" />
          DATA CONNECTED
        </span>
      </header>

      <section className="dashboard-section">
        <KpiCards kpis={kpis} />
      </section>

      <section className="chart-grid">
        <RegionalSalesChart regionalSales={regionalSales} />
        <SalesTrendsChart salesTrends={salesTrends} />
      </section>

      <section className="leaderboard-grid">
        <TopGames games={topGames} />
        <TopPublishers publishers={topPublishers} />
      </section>
    </main>
  );
}
