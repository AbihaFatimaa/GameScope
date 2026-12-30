import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function SalesTrendsChart({ salesTrends }) {
  if (!salesTrends?.length) return null;

  const chartData = salesTrends.map((item) => ({
    year: String(item.Year_of_Release),
    sales: item.Global_Sales,
    releases: item.Unique_Titles,
  }));

  return (
    <section className="chart-card">
      <div className="chart-header">
        <div>
          <h3>Sales & Release Trends</h3>
          <p>Yearly global sales and unique game titles</p>
        </div>
        <span className="chart-unit">Yearly</span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 10, right: 12, left: 4, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--grid)"
            />

            <XAxis
              dataKey="year"
              tick={{ fill: "var(--muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />

            <YAxis
              yAxisId="sales"
              tick={{ fill: "var(--muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={55}
            />

            <YAxis
              yAxisId="releases"
              orientation="right"
              tick={{ fill: "var(--muted)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={45}
            />

<Tooltip
  contentStyle={{
    backgroundColor: "var(--tooltip)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    color: "var(--text)",
    padding: "10px 12px",
  }}
  labelStyle={{
    color: "var(--text)",
    fontWeight: 600,
    marginBottom: "5px",
  }}
  itemStyle={{
    color: "var(--text)",
    fontSize: "13px",
  }}
  cursor={{
    fill: "var(--accent-soft)",
  }}
/>

            <Legend
              formatter={(value) =>
                value === "sales" ? "Global sales (M)" : "Unique titles"
              }
            />

            <Bar
              yAxisId="sales"
              dataKey="sales"
              fill="var(--chart-primary)"
              radius={[3, 3, 0, 0]}
              maxBarSize={18}
            />

            <Line
              yAxisId="releases"
              type="monotone"
              dataKey="releases"
              stroke="var(--chart-secondary)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

