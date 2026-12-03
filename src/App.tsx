import { Moon, Sun } from "lucide-react";
import { useState } from "react";
import { FavoritesView } from "./features/favorites/components/FavoritesView";
import { useFavorites } from "./features/favorites/hooks/useFavorites";
import { PokemonGrid } from "./features/pokedex/components/PokemonGrid";
import { SearchFilterBar } from "./features/pokedex/components/SearchFilterBar";
import { usePokemonList } from "./features/pokedex/hooks/usePokemonList";
import { PokemonDetailModal } from "./features/pokemon/components/PokemonDetailModal";
import { usePokemonSelection } from "./features/pokemon/hooks/usePokemonSelection";
import { ConsentBanner } from "./features/privacy/components/ConsentBanner";
import {
    LegalModal,
    type LegalDocument,
} from "./features/privacy/components/LegalModal";
import { usePrivacyConsent } from "./features/privacy/hooks/usePrivacyConsent";
import { SettingsView } from "./features/settings/components/SettingsView";
import { useSettings } from "./features/settings/context/SettingsContext";
import { exportLocalData } from "./services/privacy";
import { BottomNav } from "./shared/components/BottomNav";
import { useDebounce } from "./shared/hooks/useDebounce";
import type { PokemonTypeName } from "./types/pokemon";
import type { BottomTab } from "./types/settings";
import { runViewTransition } from "./utils/viewTransition";

export function App() {
  const [legalDocument, setLegalDocument] = useState<LegalDocument | null>(
    null,
  );
  const {
    privacyConsent,
    handleConsent,
    handleRevokeConsent,
    handleDeleteAllData,
  } = usePrivacyConsent();
  const [activeTab, setActiveTab] = useState<BottomTab>("pokedex");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<PokemonTypeName | null>(
    null,
  );
  const { selectedPokemonId, handleSelectPokemon, handleClosePokemon } =
    usePokemonSelection();

  const debouncedQuery = useDebounce(searchQuery, 220);
  const { settings, resolvedTheme, toggleLightDark } = useSettings();
  const { favorites, isFavorite, toggleFavorite, clearFavorites } =
    useFavorites();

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
    setSearchQuery("");
    setSelectedType(null);
  };

  const handleChangeTab = (tab: BottomTab) => {
    if (tab === activeTab) return;
    runViewTransition(() => setActiveTab(tab));
  };

  const tabTitles: Record<BottomTab, string> = {
    pokedex: "Pokédex",
    favorites: "Favoritos",
    settings: "Configurações",
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="brand">
            <span className="pokeball-logo" aria-hidden="true" />
            <div>
              <h1 className="brand__title">{tabTitles[activeTab]}</h1>
              <p className="brand__subtitle">
                PokéAPI Nacional • 1.025 Pokémon
              </p>
            </div>
          </div>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleLightDark}
            aria-label={
              resolvedTheme === "dark"
                ? "Mudar para tema claro"
                : "Mudar para tema escuro"
            }
            title={resolvedTheme === "dark" ? "Tema Claro" : "Tema Escuro"}
          >
            {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <main className="app-main">
        {activeTab === "pokedex" && (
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
              selectedPokemonId={selectedPokemonId}
              onToggleFavorite={toggleFavorite}
              onSelectPokemon={handleSelectPokemon}
              onLoadMore={loadMore}
              onRetry={retry}
              onClearFilters={
                searchQuery || selectedType ? handleClearFilters : undefined
              }
            />
          </>
        )}

        {activeTab === "favorites" && (
          <FavoritesView
            favorites={favorites}
            showShiny={settings.showShinyByDefault}
            isFavorite={isFavorite}
            selectedPokemonId={selectedPokemonId}
            onToggleFavorite={toggleFavorite}
            onSelectPokemon={handleSelectPokemon}
            onExplorePokedex={() => handleChangeTab("pokedex")}
          />
        )}

        {activeTab === "settings" && (
          <SettingsView
            favoritesCount={favorites.length}
            privacyConsent={privacyConsent}
            onClearFavorites={clearFavorites}
            onOpenLegal={setLegalDocument}
            onRevokeConsent={handleRevokeConsent}
            onExportData={exportLocalData}
            onDeleteAllData={handleDeleteAllData}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        favoritesCount={favorites.length}
        onChangeTab={handleChangeTab}
      />

      <PokemonDetailModal
        pokemonId={selectedPokemonId}
        defaultShiny={settings.showShinyByDefault}
        isFavorite={isFavorite}
        onToggleFavorite={toggleFavorite}
        onSelectPokemon={handleSelectPokemon}
        onClose={handleClosePokemon}
      />

      {!privacyConsent && (
        <ConsentBanner
          onSubmit={handleConsent}
          onOpenLegal={setLegalDocument}
        />
      )}
      <LegalModal
        document={legalDocument}
        onClose={() => setLegalDocument(null)}
      />
    </div>
  );
}

export default App;
