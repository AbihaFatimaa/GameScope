import { useEffect, useState } from "react";
import { api } from "../services/api";

export function useDashboardData() {
  const [data, setData] = useState({
    kpis: null,
    regionalSales: null,
    salesTrends: [],
    topGames: [],
    topPublishers: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError(null);

        const [
          kpis,
          regionalSales,
          salesTrends,
          topGames,
          topPublishers,
        ] = await Promise.all([
          api.getKPIs(),
          api.getRegionalSales(),
          api.getSalesTrends(),
          api.getTopGames(10),
          api.getTopPublishers(10),
        ]);

        if (active) {
          setData({
            kpis,
            regionalSales,
            salesTrends,
            topGames,
            topPublishers,
          });
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load dashboard data.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  return { data, loading, error };
}
