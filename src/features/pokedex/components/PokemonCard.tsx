import { useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { TypeBadge } from "../../../shared/components/TypeBadge";
import type { PokemonSummary } from "../../../types/pokemon";
import {
    formatPokemonName,
    formatPokemonNumber,
} from "../../../utils/formatters";
import { getTypeStyle } from "../../../utils/typeColors";
import { pokemonDetailQueryOptions } from "../../pokemon/hooks/usePokemonDetail";

interface PokemonCardProps {
  pokemon: PokemonSummary;
  isFavorite: boolean;
  showShiny?: boolean;
  hasViewTransitionName?: boolean;
  onSelect: (id: number) => void;
  onToggleFavorite: (pokemon: PokemonSummary) => void;
}

export function PokemonCard({
  pokemon,
  isFavorite,
  showShiny = false,
  hasViewTransitionName = true,
  onSelect,
  onToggleFavorite,
}: PokemonCardProps) {
  const primaryStyle = getTypeStyle(pokemon.types[0] ?? "normal");
  const artwork = showShiny ? pokemon.shinyArtworkUrl : pokemon.artworkUrl;
  const queryClient = useQueryClient();
  const prefetchDetail = () => {
    void queryClient.prefetchQuery(pokemonDetailQueryOptions(pokemon.id));
  };

  return (
    <article
      className="pokemon-card"
      style={
        {
          "--card-accent": primaryStyle.color,
          "--card-soft": primaryStyle.bgSoft,
        } as React.CSSProperties
      }
      onPointerEnter={prefetchDetail}
      onFocus={prefetchDetail}
      onClick={() => onSelect(pokemon.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(pokemon.id);
        }
      }}
      aria-label={`Ver detalhes de ${formatPokemonName(pokemon.name)}`}
    >
      <div className="pokemon-card__top">
        <span className="pokemon-card__number">
          {formatPokemonNumber(pokemon.id)}
        </span>
        <button
          type="button"
          className={`fav-icon-btn ${isFavorite ? "is-active" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(pokemon);
          }}
          aria-label={
            isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"
          }
          aria-pressed={isFavorite}
        >
          <Heart size={15} fill={isFavorite ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="pokemon-card__image-wrap">
        <img
          src={artwork}
          alt={formatPokemonName(pokemon.name)}
          loading="lazy"
          className="pokemon-card__image"
          style={
            hasViewTransitionName
              ? { viewTransitionName: `pokemon-art-${pokemon.id}` }
              : undefined
          }
        />
      </div>

      <h3
        className="pokemon-card__name"
        title={formatPokemonName(pokemon.name)}
      >
        {formatPokemonName(pokemon.name)}
      </h3>

      <div className="pokemon-card__types">
        {pokemon.types.map((t) => (
          <TypeBadge key={t} type={t} compact />
        ))}
      </div>
    </article>
  );
}
