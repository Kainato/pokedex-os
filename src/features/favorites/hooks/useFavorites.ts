import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadFavorites, saveFavorites } from '../../../services/storage';
import type { FavoritePokemon, PokemonSummary } from '../../../types/pokemon';

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoritePokemon[]>(() => loadFavorites());

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  const favoriteIds = useMemo(() => new Set(favorites.map((f) => f.id)), [favorites]);

  const isFavorite = useCallback((id: number) => favoriteIds.has(id), [favoriteIds]);

  const toggleFavorite = useCallback((pokemon: PokemonSummary) => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === pokemon.id);
      if (exists) {
        return prev.filter((item) => item.id !== pokemon.id);
      }
      const nextItem: FavoritePokemon = {
        id: pokemon.id,
        name: pokemon.name,
        types: pokemon.types,
        artworkUrl: pokemon.artworkUrl,
        addedAt: Date.now(),
      };
      return [nextItem, ...prev].sort((a, b) => a.id - b.id);
    });
  }, []);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
  }, []);

  return {
    favorites,
    isFavorite,
    toggleFavorite,
    clearFavorites,
  };
}
