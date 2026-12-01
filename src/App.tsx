import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { FavoritesView } from './components/FavoritesView';
import { PokemonDetailModal } from './components/PokemonDetailModal';
import { PokemonGrid } from './components/PokemonGrid';
import { SearchFilterBar } from './components/SearchFilterBar';
import { SettingsView } from './components/SettingsView';
import { useDebounce } from './hooks/useDebounce';
import { useFavorites } from './hooks/useFavorites';
import { usePokemonList } from './hooks/usePokemonList';
import { useTheme } from './hooks/useTheme';
import type { PokemonTypeName } from './types/pokemon';
import type { BottomTab } from './types/settings';

export function App() {
  const [activeTab, setActiveTab] = useState<BottomTab>('pokedex');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<PokemonTypeName | null>(null);
  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(null);

  const debouncedQuery = useDebounce(searchQuery, 220);
  const { settings, resolvedTheme, setTheme, toggleLightDark, setShowShinyByDefault } =
    useTheme();
  const { favorites, isFavorite, toggleFavorite, clearFavorites } = useFavorites();

  const {
    items,
    totalCount,
    isInitialLoading,
    isLoadingMore,
    hasMore,
    error,
    loadMore,
    retry,
  } = usePokemonList({
    searchQuery: debouncedQuery,
    selectedType,
  });

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedType(null);
  };

  const tabTitles: Record<BottomTab, string> = {
    pokedex: 'Pokédex',
    favorites: 'Favoritos',
    settings: 'Configurações',
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="brand">
            <span className="pokeball-logo" aria-hidden="true" />
            <div>
              <h1 className="brand__title">{tabTitles[activeTab]}</h1>
              <p className="brand__subtitle">PokéAPI Nacional • 1.025 Pokémon</p>
            </div>
          </div>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleLightDark}
            aria-label={
              resolvedTheme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'
            }
            title={resolvedTheme === 'dark' ? 'Tema Claro' : 'Tema Escuro'}
          >
            {resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <main className="app-main">
        {activeTab === 'pokedex' && (
          <>
            <SearchFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedType={selectedType}
              onSelectType={setSelectedType}
              totalCount={totalCount}
              isLoading={isInitialLoading}
            />

            <PokemonGrid
              items={items}
              isInitialLoading={isInitialLoading}
              isLoadingMore={isLoadingMore}
              hasMore={hasMore}
              error={error}
              showShiny={settings.showShinyByDefault}
              isFavorite={isFavorite}
              onToggleFavorite={toggleFavorite}
              onSelectPokemon={setSelectedPokemonId}
              onLoadMore={loadMore}
              onRetry={retry}
              onClearFilters={searchQuery || selectedType ? handleClearFilters : undefined}
            />
          </>
        )}

        {activeTab === 'favorites' && (
          <FavoritesView
            favorites={favorites}
            showShiny={settings.showShinyByDefault}
            isFavorite={isFavorite}
            onToggleFavorite={toggleFavorite}
            onSelectPokemon={setSelectedPokemonId}
            onExplorePokedex={() => setActiveTab('pokedex')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            favoritesCount={favorites.length}
            onChangeTheme={setTheme}
            onToggleShinyDefault={setShowShinyByDefault}
            onClearFavorites={clearFavorites}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        favoritesCount={favorites.length}
        onChangeTab={setActiveTab}
      />

      <PokemonDetailModal
        pokemonId={selectedPokemonId}
        defaultShiny={settings.showShinyByDefault}
        isFavorite={isFavorite}
        onToggleFavorite={toggleFavorite}
        onSelectPokemon={setSelectedPokemonId}
        onClose={() => setSelectedPokemonId(null)}
      />
    </div>
  );
}

export default App;
