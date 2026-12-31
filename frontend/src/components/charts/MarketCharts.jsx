import { useEffect, useState } from "react";
import {
  Bar, BarChart, CartesianGrid, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

// Must match the backend address used in services/api.
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const axis = { fill: "var(--muted)", fontSize: 11 };
const tooltip = {
  background: "var(--tooltip)",
  border: "1px solid var(--border)",
  color: "var(--text)",
};

function ChartCard({ title, note, children }) {
  return (
    <article className="chart-card">
      <div className="chart-header">
        <div>
          <h3>{title}</h3>
          <p>{note}</p>
        </div>
      </div>
      <div className="chart-container">{children}</div>
    </article>
  );
}

function SalesBars({ title, note, rows, category, value }) {
  return (
    <ChartCard title={title} note={note}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical">
          <CartesianGrid stroke="var(--grid)" horizontal={false} />
          <XAxis type="number" tick={axis} />
          <YAxis type="category" dataKey={category} tick={axis} width={90} interval={0} />
          <Tooltip contentStyle={tooltip} cursor={{ fill: "var(--accent-soft)" }} />
          <Bar dataKey={value} name="Million units" fill="var(--chart-secondary)" />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function ReleaseTrendsChart({ salesTrends }) {
  return (
    <ChartCard title="Releases over time" note="Game releases per year, counted per platform">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={salesTrends || []}>
          <CartesianGrid stroke="var(--grid)" vertical={false} />
          <XAxis dataKey="Year_of_Release" tick={axis} />
          <YAxis tick={axis} allowDecimals={false} />
          <Tooltip contentStyle={tooltip} />
          <Line dataKey="Game_Entries" name="Releases" stroke="var(--chart-secondary)" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function GenrePlatformCharts({ filters }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams(
      Object.entries(filters).filter(([, value]) => value)
    );
    const load = async (path) => {
      const response = await fetch(`${API_URL}/analytics/${path}?${params}`, {
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      return response.json();
    };

    setData(null);
    setError("");
    Promise.all([load("genre-performance"), load("platform-performance")])
      .then(([genres, platforms]) => setData({ genres, platforms }))
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      });

    return () => controller.abort();
  }, [filters]);

  if (error) return <div className="page-status error">Unable to load comparisons: {error}</div>;
  if (!data) return <div className="page-status">Loading comparisons...</div>;

  // Rows arrive sorted by total sales; averages need their own sort.
  const charts = [
    ["genres", "Genre", "genre"],
    ["platforms", "Platform", "platform"],
  ].flatMap(([key, category, label]) =>
    [["Global_Sales", "Total"], ["Average_Sales", "Average"]].map(([value, kind]) => ({
      title: `${kind} sales by ${label}`,
      note: `Top 10, million units${kind === "Average" ? " per release" : ""}`,
      rows: [...data[key]].sort((a, b) => b[value] - a[value]).slice(0, 10),
      category,
      value,
    }))
  );

  return (
    <section className="chart-grid">
      {charts.map((chart) => <SalesBars key={chart.title} {...chart} />)}
    </section>
  );
}
