import { Search, X } from 'lucide-react';
import type { PokemonTypeName } from '../../../types/pokemon';
import { POKEMON_TYPES, getTypeStyle } from '../../../utils/typeColors';

interface SearchFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedType: PokemonTypeName | null;
  onSelectType: (type: PokemonTypeName | null) => void;
  totalCount: number;
  isLoading: boolean;
}

export function SearchFilterBar({
  searchQuery,
  onSearchChange,
  selectedType,
  onSelectType,
  totalCount,
  isLoading,
}: SearchFilterBarProps) {
  return (
    <section className="search-filter-bar" aria-label="Busca e filtro de Pokémon">
      <div className="search-row">
        <div className="search-input-wrap">
          <Search size={18} className="search-input-wrap__icon" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar por nome ou número (ex: pikachu, 25)..."
            className="search-input"
            aria-label="Buscar Pokémon por nome ou número"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-input-wrap__clear"
              onClick={() => onSearchChange('')}
              aria-label="Limpar busca"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <span className="results-counter">
          {isLoading ? 'Carregando...' : `${totalCount} encontrados`}
        </span>
      </div>

      <div className="type-filter-scroll" role="tablist" aria-label="Filtrar por tipo">
        <button
          type="button"
          role="tab"
          aria-selected={selectedType === null}
          className={`type-chip ${selectedType === null ? 'is-active' : ''}`}
          onClick={() => onSelectType(null)}
        >
          Todos
        </button>
        {POKEMON_TYPES.map((type) => {
          const style = getTypeStyle(type);
          const active = selectedType === type;
          return (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={active}
              className={`type-chip ${active ? 'is-active' : ''}`}
              style={
                active
                  ? { backgroundColor: style.color, color: style.textOnBadge, borderColor: style.color }
                  : { '--chip-dot': style.color } as React.CSSProperties
              }
              onClick={() => onSelectType(active ? null : type)}
            >
              {!active && <span className="type-chip__dot" style={{ backgroundColor: style.color }} />}
              {style.labelPt}
            </button>
          );
        })}
      </div>
    </section>
  );
}
