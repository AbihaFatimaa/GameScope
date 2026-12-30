const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`API error ${response.status}: ${message}`);
  }

  return response.json();
}

export const api = {
  getHealth: () =>
    request("/health"),

  getKPIs: () =>
    request("/analytics/kpis"),

  getRegionalSales: () =>
    request("/analytics/regional-sales"),

  getTopGames: (limit = 10) =>
    request(`/analytics/top-games?limit=${limit}`),

  getTopPublishers: (limit = 10) =>
    request(`/analytics/top-publishers?limit=${limit}`),

  getSalesTrends: () =>
    request("/analytics/sales-trends"),

  getGenrePerformance: () =>
    request("/analytics/genre-performance"),

  getPlatformPerformance: () =>
    request("/analytics/platform-performance"),

  getFilterOptions: () =>
    request("/analytics/filter-options"),

  getRegionalPreferences: () =>
    request("/analytics/regional-preferences"),

  searchGames: (filters = {}) => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        params.append(key, value);
      }
    });

    return request(`/analytics/games?${params.toString()}`);
  },

  compareGames: (gameNames) => {
    const params = new URLSearchParams();

    gameNames.forEach((name) => params.append("games", name));

    return request(`/analytics/compare?${params.toString()}`);
  },

  predictSales: (gameData) =>
    request("/predict", {
      method: "POST",
      body: JSON.stringify(gameData),
    }),
};
