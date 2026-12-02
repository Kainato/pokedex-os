import { Moon, Sun } from "lucide-react";
import { useState } from "react";
import { BottomNav } from "./components/BottomNav";
import { ConsentBanner } from "./components/ConsentBanner";
import { FavoritesView } from "./components/FavoritesView";
import { LegalModal, type LegalDocument } from "./components/LegalModal";
import { PokemonDetailModal } from "./components/PokemonDetailModal";
import { PokemonGrid } from "./components/PokemonGrid";
import { SearchFilterBar } from "./components/SearchFilterBar";
import { SettingsView } from "./components/SettingsView";
import { useDebounce } from "./hooks/useDebounce";
import { useFavorites } from "./hooks/useFavorites";
import { usePokemonList } from "./hooks/usePokemonList";
import { useTheme } from "./hooks/useTheme";
import { fetchPokemonDetail } from "./services/pokeapi";
import {
    clearAllLocalData,
    clearPrivacyConsent,
    exportLocalData,
    LEGAL_DOCUMENT_VERSION,
    loadPrivacyConsent,
    savePrivacyConsent,
} from "./services/privacy";
import type { PokemonDetail, PokemonTypeName } from "./types/pokemon";
import type { ConsentChoice } from "./types/privacy";
import type { BottomTab } from "./types/settings";
import { runViewTransition } from "./utils/viewTransition";

export function App() {
  const [legalDocument, setLegalDocument] = useState<LegalDocument | null>(
    null,
  );
  const [privacyConsent, setPrivacyConsent] = useState(() =>
    loadPrivacyConsent(),
  );
  const [activeTab, setActiveTab] = useState<BottomTab>("pokedex");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<PokemonTypeName | null>(
    null,
  );
  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(
    null,
  );
  const [selectedPokemonDetail, setSelectedPokemonDetail] =
    useState<PokemonDetail | null>(null);

  const debouncedQuery = useDebounce(searchQuery, 220);
  const {
    settings,
    resolvedTheme,
    setTheme,
    toggleLightDark,
    setShowShinyByDefault,
  } = useTheme();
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

  const handleSelectPokemon = async (id: number) => {
    try {
      const detail = await fetchPokemonDetail(id);
      runViewTransition(() => {
        setSelectedPokemonDetail(detail);
        setSelectedPokemonId(id);
      });
    } catch {
      runViewTransition(() => {
        setSelectedPokemonDetail(null);
        setSelectedPokemonId(id);
      });
    }
  };

  const handleClosePokemon = () => {
    runViewTransition(() => {
      setSelectedPokemonId(null);
      setSelectedPokemonDetail(null);
    });
  };

  const handleConsent = (cookieChoice: ConsentChoice) => {
    const nextConsent = {
      acceptedTerms: true as const,
      termsVersion: LEGAL_DOCUMENT_VERSION,
      acceptedAt: new Date().toISOString(),
      cookieChoice,
      optionalAnalytics: cookieChoice === "all",
      optionalMarketing: false as const,
    };
    savePrivacyConsent(nextConsent);
    setPrivacyConsent(nextConsent);
  };

  const handleRevokeConsent = () => {
    clearPrivacyConsent();
    setPrivacyConsent(null);
  };

  const handleDeleteAllData = () => {
    clearAllLocalData();
    window.location.reload();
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
            settings={settings}
            favoritesCount={favorites.length}
            privacyConsent={privacyConsent}
            onChangeTheme={setTheme}
            onToggleShinyDefault={setShowShinyByDefault}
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
        initialDetail={selectedPokemonDetail}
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
