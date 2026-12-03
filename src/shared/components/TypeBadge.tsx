import type { PokemonTypeName } from '../../types/pokemon';
import { getTypeStyle } from '../../utils/typeColors';

interface TypeBadgeProps {
  type: PokemonTypeName;
  compact?: boolean;
}

export function TypeBadge({ type, compact = false }: TypeBadgeProps) {
  const style = getTypeStyle(type);
  return (
    <span
      className={`type-badge ${compact ? 'type-badge--compact' : ''}`}
      style={{
        backgroundColor: style.color,
        color: style.textOnBadge,
      }}
    >
      {style.labelPt}
    </span>
  );
}
