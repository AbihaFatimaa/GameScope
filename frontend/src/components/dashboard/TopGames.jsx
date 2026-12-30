export default function TopGames({ games }) {
  if (!games?.length) return null;

  return (
    <section className="data-card">
      <div className="section-heading">
        <div>
          <h3>Top-Selling Games</h3>
          <p>Ranked by combined global sales</p>
        </div>
        <span className="section-tag">TOP 10</span>
      </div>

      <div className="leaderboard">
        {games.map((game, index) => (
          <div className="leaderboard-row" key={`${game.Name}-${index}`}>
            <span className="rank">{String(index + 1).padStart(2, "0")}</span>

            <div className="leaderboard-info">
              <strong>{game.Name}</strong>
              <span>{game.platform_count} platforms</span>
            </div>

            <strong className="leaderboard-value">
              {Number(game.Global_Sales).toFixed(2)}M
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}
