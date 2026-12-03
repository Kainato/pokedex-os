import type { PokemonStat } from "../../../types/pokemon";
import { getStatColor } from "../../../utils/formatters";

interface StatsBarsProps {
  stats: PokemonStat[];
}

export function StatsBars({ stats }: StatsBarsProps) {
  const total = stats.reduce((acc, s) => acc + s.baseStat, 0);

  return (
    <div className="stats-list">
      {stats.map((stat) => {
        const pct = Math.min(100, Math.round((stat.baseStat / 180) * 100));
        return (
          <div key={stat.name} className="stat-row">
            <span className="stat-row__label">{stat.label}</span>
            <span className="stat-row__value">{stat.baseStat}</span>
            <div className="stat-row__track">
              <div
                className="stat-row__fill"
                style={{
                  transform: `scaleX(${Math.max(4, pct) / 100})`,
                  backgroundColor: getStatColor(stat.baseStat),
                }}
              />
            </div>
          </div>
        );
      })}
      <div className="stat-row stat-row--total">
        <span className="stat-row__label">Total</span>
        <span className="stat-row__value">{total}</span>
        <span className="stat-row__note">Base Stats</span>
      </div>
    </div>
  );
}
