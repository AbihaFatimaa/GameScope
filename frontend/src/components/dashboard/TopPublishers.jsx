export default function TopPublishers({ publishers }) {
  if (!publishers?.length) return null;

  return (
    <section className="data-card">
      <div className="section-heading">
        <div>
          <h3>Leading Publishers</h3>
          <p>Publishers ranked by global sales</p>
        </div>
        <span className="section-tag">TOP 10</span>
      </div>

      <div className="leaderboard">
        {publishers.map((publisher, index) => (
          <div className="leaderboard-row" key={`${publisher.Publisher}-${index}`}>
            <span className="rank">{String(index + 1).padStart(2, "0")}</span>

            <div className="leaderboard-info">
              <strong>{publisher.Publisher}</strong>
              <span>{publisher.Game_Count} unique games</span>
            </div>

            <strong className="leaderboard-value">
              {Number(publisher.Global_Sales).toFixed(2)}M
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}
