import { ChevronRight } from 'lucide-react';
import type { EvolutionNode } from '../../../types/pokemon';
import { formatPokemonName, formatPokemonNumber } from '../../../utils/formatters';

interface EvolutionChainProps {
  root: EvolutionNode | null;
  currentPokemonId: number;
  onSelectPokemon: (id: number) => void;
}

function EvolutionStage({
  node,
  currentPokemonId,
  onSelectPokemon,
  isRoot = false,
}: {
  node: EvolutionNode;
  currentPokemonId: number;
  onSelectPokemon: (id: number) => void;
  isRoot?: boolean;
}) {
  const isCurrent = node.id === currentPokemonId;

  return (
    <div className="evo-branch">
      {!isRoot && (
        <div className="evo-arrow">
          <ChevronRight size={18} />
          {node.triggerText && <span className="evo-trigger">{node.triggerText}</span>}
        </div>
      )}

      <button
        type="button"
        className={`evo-card ${isCurrent ? 'is-current' : ''}`}
        onClick={() => onSelectPokemon(node.id)}
        aria-current={isCurrent ? 'true' : undefined}
      >
        <img
          src={node.artworkUrl}
          alt={formatPokemonName(node.name)}
          className="evo-card__img"
          loading="lazy"
        />
        <span className="evo-card__num">{formatPokemonNumber(node.id)}</span>
        <span className="evo-card__name">{formatPokemonName(node.name)}</span>
      </button>

      {node.evolvesTo.length > 0 && (
        <div className={`evo-children ${node.evolvesTo.length > 1 ? 'evo-children--multi' : ''}`}>
          {node.evolvesTo.map((child) => (
            <EvolutionStage
              key={child.id}
              node={child}
              currentPokemonId={currentPokemonId}
              onSelectPokemon={onSelectPokemon}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function EvolutionChain({
  root,
  currentPokemonId,
  onSelectPokemon,
}: EvolutionChainProps) {
  if (!root) {
    return <p className="muted-text">Cadeia de evolução indisponível.</p>;
  }

  return (
    <div className="evo-chain-scroll">
      <EvolutionStage
        node={root}
        currentPokemonId={currentPokemonId}
        onSelectPokemon={onSelectPokemon}
        isRoot
      />
    </div>
  );
}
