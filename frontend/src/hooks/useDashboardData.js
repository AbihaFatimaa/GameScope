
import { useEffect, useState } from "react";
import { api } from "../services/api";

export function useDashboardData(filters = {}) {
  const { genre, platform, publisher, year } = filters;

  const [data, setData] = useState({
    kpis: null,
    regionalSales: null,
    salesTrends: [],
    topGames: [],
    topPublishers: [],
    genrePerformance: [],
    platformPerformance: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError(null);

        const activeFilters = {
          genre,
          platform,
          publisher,
          year,
        };

        const [
          kpis,
          regionalSales,
          salesTrends,
          topGames,
          topPublishers,
          genrePerformance,
          platformPerformance,
        ] = await Promise.all([
          api.getKPIs(activeFilters),
          api.getRegionalSales(activeFilters),
          api.getSalesTrends(activeFilters),
          api.getTopGames(10, activeFilters),
          api.getTopPublishers(10, activeFilters),
          api.getGenrePerformance(activeFilters),
          api.getPlatformPerformance(activeFilters),
        ]);

        if (active) {
          setData({
            kpis,
            regionalSales,
            salesTrends,
            topGames,
            topPublishers,
            genrePerformance,
            platformPerformance,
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
  }, [genre, platform, publisher, year]);

  return { data, loading, error };
}
