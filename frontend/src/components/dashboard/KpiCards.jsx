function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value ?? 0);
}

function formatSales(value) {
  return `${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value ?? 0)}M`;
}

export default function KpiCards({ kpis }) {
  if (!kpis) return null;

  const cards = [
    {
      label: "Unique Game Titles",
      value: formatNumber(kpis.unique_titles),
      description: "Distinct titles in the dataset",
    },
    {
      label: "Global Sales",
      value: formatSales(kpis.total_global_sales),
      description: "Combined worldwide sales",
    },
    {
      label: "Platforms",
      value: formatNumber(kpis.total_platforms),
      description: "Gaming platforms covered",
    },
    {
      label: "Genres",
      value: formatNumber(kpis.total_genres),
      description: "Unique game genres",
    },
    {
      label: "Dataset Records",
      value: formatNumber(kpis.total_games),
      description: "Total game records analyzed",
    },
  ];

  return (
    <section className="kpi-grid">
      {cards.map((card, index) => (
        <article className="kpi-card" key={card.label}>
          <div className="kpi-card-top">
            <span className="kpi-label">{card.label}</span>
            <span className="kpi-index">
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>

          <h2 className="kpi-value">{card.value}</h2>
          <p className="kpi-description">{card.description}</p>
        </article>
      ))}
    </section>
  );
}
