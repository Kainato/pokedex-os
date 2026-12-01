import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchPokemonCatalog,
  fetchPokemonIdsByType,
  fetchPokemonSummariesBatch,
} from '../services/pokeapi';
import type { PokemonListEntry, PokemonSummary, PokemonTypeName } from '../types/pokemon';

const PAGE_SIZE = 24;

interface UsePokemonListParams {
  searchQuery: string;
  selectedType: PokemonTypeName | null;
}

export function usePokemonList({ searchQuery, selectedType }: UsePokemonListParams) {
  const [baseEntries, setBaseEntries] = useState<PokemonListEntry[]>([]);
  const [items, setItems] = useState<PokemonSummary[]>([]);
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const requestIdRef = useRef(0);

  // Load either the full National Dex catalog or the type-filtered index
  useEffect(() => {
    let active = true;
    setIsCatalogLoading(true);
    setError(null);

    const loadIndex = selectedType
      ? fetchPokemonIdsByType(selectedType)
      : fetchPokemonCatalog();

    loadIndex
      .then((entries) => {
        if (!active) return;
        setBaseEntries(entries);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Erro ao carregar lista de Pokémon.');
      })
      .finally(() => {
        if (active) setIsCatalogLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedType, reloadNonce]);

  const filteredEntries = useMemo(() => {
    const raw = searchQuery.trim().toLowerCase();
    if (!raw) return baseEntries;

    const cleanNum = raw.replace(/^#/, '');
    const isNumericQuery = /^\d+$/.test(cleanNum);

    if (isNumericQuery) {
      const exactId = Number(cleanNum);
      return baseEntries
        .filter(
          (entry) =>
            entry.id === exactId ||
            String(entry.id).includes(cleanNum) ||
            String(entry.id).padStart(4, '0').includes(cleanNum)
        )
        .sort((a, b) => {
          if (a.id === exactId && b.id !== exactId) return -1;
          if (b.id === exactId && a.id !== exactId) return 1;
          return a.id - b.id;
        });
    }

    return baseEntries.filter((entry) => entry.name.toLowerCase().includes(raw));
  }, [baseEntries, searchQuery]);

  const loadPage = useCallback(
    async (offset: number, reset: boolean) => {
      const currentReq = ++requestIdRef.current;
      const slice = filteredEntries.slice(offset, offset + PAGE_SIZE);

      if (reset) {
        setItems([]);
      }
      if (slice.length === 0) {
        setIsLoadingMore(false);
        return;
      }

      setIsLoadingMore(true);
      setError(null);

      try {
        const summaries = await fetchPokemonSummariesBatch(slice.map((e) => e.id));
        if (requestIdRef.current !== currentReq) return;
        setItems((prev) => (reset ? summaries : [...prev, ...summaries]));
      } catch (err: unknown) {
        if (requestIdRef.current !== currentReq) return;
        setError(err instanceof Error ? err.message : 'Falha ao carregar os dados dos Pokémon.');
      } finally {
        if (requestIdRef.current === currentReq) {
          setIsLoadingMore(false);
        }
      }
    },
    [filteredEntries]
  );

  // Reset and load first page whenever filteredEntries changes (and catalog is ready)
  useEffect(() => {
    if (isCatalogLoading) return;
    void loadPage(0, true);
  }, [isCatalogLoading, loadPage]);

  const hasMore = items.length < filteredEntries.length;

  const loadMore = useCallback(() => {
    if (isCatalogLoading || isLoadingMore || !hasMore || error) return;
    void loadPage(items.length, false);
  }, [isCatalogLoading, isLoadingMore, hasMore, error, loadPage, items.length]);

  const retry = useCallback(() => {
    if (baseEntries.length === 0) {
      setReloadNonce((n) => n + 1);
    } else {
      void loadPage(items.length, items.length === 0);
    }
  }, [baseEntries.length, loadPage, items.length]);

  const isInitialLoading = isCatalogLoading || (isLoadingMore && items.length === 0);

  return {
    items,
    totalCount: filteredEntries.length,
    isInitialLoading,
    isLoadingMore,
    hasMore,
    error,
    loadMore,
    retry,
  };
}
