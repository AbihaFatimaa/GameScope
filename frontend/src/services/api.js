export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

// Build query strings for API filters and parameters
function buildQuery(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      params.append(key, value);
    }
  });

  const query = params.toString();
  return query ? `?${query}` : "";
}

// Reusable API request handler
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

// GameScope API methods
export const api = {
  // Dashboard KPIs
  getKPIs: (filters = {}) =>
    request(`/analytics/kpis${buildQuery(filters)}`),

  // Regional sales
  getRegionalSales: (filters = {}) =>
    request(`/analytics/regional-sales${buildQuery(filters)}`),

  // Top-selling games
  getTopGames: (limit = 10, filters = {}) =>
    request(
      `/analytics/top-games${buildQuery({
        limit,
        ...filters,
      })}`
    ),

  // Top publishers
  getTopPublishers: (limit = 10, filters = {}) =>
    request(
      `/analytics/top-publishers${buildQuery({
        limit,
        ...filters,
      })}`
    ),

  // Sales trends
  getSalesTrends: (filters = {}) =>
    request(`/analytics/sales-trends${buildQuery(filters)}`),

  // Genre performance
  getGenrePerformance: (filters = {}) =>
    request(`/analytics/genre-performance${buildQuery(filters)}`),

  // Platform performance
  getPlatformPerformance: (filters = {}) =>
    request(`/analytics/platform-performance${buildQuery(filters)}`),

  // Dynamic filter options
  getFilterOptions: () =>
    request("/analytics/filter-options"),

  // Regional preferences (currently not filter-aware)
  getRegionalPreferences: () =>
    request("/analytics/regional-preferences"),

  // Search games with optional filters
  searchGames: (filters = {}) =>
    request(`/analytics/games${buildQuery(filters)}`),

  // Compare selected games
  compareGames: (gameNames) => {
    const params = new URLSearchParams();

    gameNames.forEach((name) => {
      params.append("games", name);
    });

    return request(`/analytics/compare?${params.toString()}`);
  },

  // Predict game sales
  predictSales: (gameData) =>
    request("/predict", {
      method: "POST",
      body: JSON.stringify(gameData),
    }),
  // Ask GameScope AI Research Assistant
  askRag: (question) =>
    request("/rag/ask", {
      method: "POST",
      body: JSON.stringify({ question }),
    }),
};