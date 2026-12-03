export function PokemonCardSkeleton() {
  return (
    <div className="pokemon-card pokemon-card--skeleton" aria-hidden="true">
      <div className="pokemon-card__top">
        <span className="skeleton-box skeleton-num" />
        <span className="skeleton-box skeleton-heart" />
      </div>
      <div className="pokemon-card__image-wrap">
        <div className="skeleton-box skeleton-img" />
      </div>
      <div className="skeleton-box skeleton-name" />
      <div className="pokemon-card__types">
        <span className="skeleton-box skeleton-pill" />
      </div>
    </div>
  );
}
