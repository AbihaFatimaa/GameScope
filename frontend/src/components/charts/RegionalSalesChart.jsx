import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function RegionalSalesChart({ regionalSales }) {
  if (!regionalSales) return null;

  const chartData = Object.entries(regionalSales).map(
    ([region, sales]) => ({
      region,
      sales,
    })
  );

  return (
    <section className="chart-card">
      <div className="chart-header">
        <div>
          <h3>Regional Sales Distribution</h3>
          <p>Global sales contribution by region</p>
        </div>
        <span className="chart-unit">Millions</span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 12, left: 4, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--grid)"
            />

            <XAxis
              dataKey="region"
              tick={{ fill: "var(--muted)", fontSize: 11 }}
              interval={0}
              tickFormatter={(name) => (name === "North America" ? "N. America" : name)}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fill: "var(--muted)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={55}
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
            <Bar
              dataKey="sales"
              fill="var(--chart-primary)"
              radius={[6, 6, 0, 0]}
              maxBarSize={65}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}