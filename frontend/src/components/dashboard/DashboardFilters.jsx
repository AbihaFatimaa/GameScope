
import { useEffect, useState } from "react";
import { api } from "../../services/api";

export default function DashboardFilters({ filters, onChange, onReset }) {
  const [options, setOptions] = useState({
    genres: [],
    platforms: [],
    publishers: [],
    years: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadOptions() {
      try {
        const result = await api.getFilterOptions();

        setOptions({
          genres: result.genres || [],
          platforms: result.platforms || [],
          publishers: result.publishers || [],
          years: result.years || [],
        });
      } catch (err) {
        setError(err.message || "Unable to load filter options.");
      } finally {
        setLoading(false);
      }
    }

    loadOptions();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    onChange({
      ...filters,
      [name]: name === "year" && value ? Number(value) : value,
    });
  };

  if (loading) {
    return <div className="filter-panel">Loading filters...</div>;
  }

  if (error) {
    return <div className="filter-panel error">{error}</div>;
  }

  return (
    <section className="filter-panel">
      <div className="filter-heading">
        <div>
          <span className="eyebrow">REFINE YOUR VIEW</span>
          <h2>Dashboard Filters</h2>
        </div>

        <button
          type="button"
          className="filter-reset"
          onClick={onReset}
        >
          Reset Filters
        </button>
      </div>

      <div className="filter-controls">
        <label className="filter-field">
          <span>Genre</span>
          <select name="genre" value={filters.genre} onChange={handleChange}>
            <option value="">All Genres</option>
            {options.genres.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span>Platform</span>
          <select
            name="platform"
            value={filters.platform}
            onChange={handleChange}
          >
            <option value="">All Platforms</option>
            {options.platforms.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span>Publisher</span>
          <input
            type="text"
            name="publisher"
            list="publisher-options"
            placeholder="Search publisher..."
            value={filters.publisher}
            onChange={handleChange}
          />
          <datalist id="publisher-options">
            {options.publishers.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </label>

        <label className="filter-field">
          <span>Release Year</span>
          <select name="year" value={filters.year} onChange={handleChange}>
            <option value="">All Years</option>
            {options.years.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
