import { Loader2, Sparkles, Swords } from 'lucide-react';
import type { PokemonMoveDetail, PokemonMoveRef } from '../../../types/pokemon';
import { formatLearnMethod } from '../../../utils/formatters';
import { TypeBadge } from '../../../shared/components/TypeBadge';

interface MovesSectionProps {
  moveRefs: PokemonMoveRef[];
  loadedMoves: PokemonMoveDetail[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  onLoadMore: () => void;
}

const DAMAGE_CLASS_LABELS: Record<PokemonMoveDetail['damageClass'], string> = {
  physical: 'Físico',
  special: 'Especial',
  status: 'Status',
};

export function MovesSection({
  moveRefs,
  loadedMoves,
  isLoading,
  error,
  hasMore,
  onLoadMore,
}: MovesSectionProps) {
  const refMap = new Map(moveRefs.map((m) => [m.name, m]));

  if (moveRefs.length === 0) {
    return <p className="muted-text">Nenhum golpe registrado para este Pokémon.</p>;
  }

  return (
    <div className="moves-section">
      <div className="moves-list">
        {loadedMoves.map((move) => {
          const ref = refMap.get(move.name);
          return (
            <div key={move.name} className="move-card">
              <div className="move-card__header">
                <div className="move-card__title-group">
                  <strong className="move-card__name">{move.displayName}</strong>
                  {ref && (
                    <span className="move-card__learn">
                      {formatLearnMethod(ref.learnMethod, ref.levelLearnedAt)}
                    </span>
                  )}
                </div>
                <div className="move-card__badges">
                  <TypeBadge type={move.type} compact />
                  <span className="lang-pill" title="Idioma da descrição">
                    {move.language.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="move-card__metrics">
                <span>
                  <Swords size={12} /> {DAMAGE_CLASS_LABELS[move.damageClass]}
                </span>
                <span>Poder: {move.power ?? '—'}</span>
                <span>Prec.: {move.accuracy ? `${move.accuracy}%` : '—'}</span>
                <span>PP: {move.pp ?? '—'}</span>
              </div>

              <p className="move-card__desc">{move.description}</p>
            </div>
          );
        })}
      </div>

      {isLoading && (
        <div className="moves-loading">
          <Loader2 size={18} className="spin" />
          <span>Carregando golpes...</span>
        </div>
      )}

      {error && <p className="error-inline-text">{error}</p>}

      {hasMore && !isLoading && (
        <button type="button" className="btn btn--secondary btn--full" onClick={onLoadMore}>
          <Sparkles size={15} />
          Carregar mais golpes ({loadedMoves.length} de {moveRefs.length})
        </button>
      )}
    </div>
  );
}
