import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import {
    fetchPokemonCatalog,
    fetchPokemonIdsByType,
    fetchPokemonSummariesBatch,
} from "../../../services/pokeapi";
import type {
    PokemonListEntry,
    PokemonSummary,
    PokemonTypeName,
} from "../../../types/pokemon";

const PAGE_SIZE = 24;

interface UsePokemonListParams {
  searchQuery: string;
  selectedType: PokemonTypeName | null;
}

interface ListPage {
  items: PokemonSummary[];
  nextOffset: number | null;
}

function filterEntries(
  entries: PokemonListEntry[],
  query: string,
): PokemonListEntry[] {
  if (!query) return entries;

  const cleanNum = query.replace(/^#/, "");
  const isNumericQuery = /^\d+$/.test(cleanNum);

  if (isNumericQuery) {
    const exactId = Number(cleanNum);
    return entries
      .filter(
        (entry) =>
          entry.id === exactId ||
          String(entry.id).includes(cleanNum) ||
          String(entry.id).padStart(4, "0").includes(cleanNum),
      )
      .sort((a, b) => {
        if (a.id === exactId && b.id !== exactId) return -1;
        if (b.id === exactId && a.id !== exactId) return 1;
        return a.id - b.id;
      });
  }

  return entries.filter((entry) => entry.name.toLowerCase().includes(query));
}

export function usePokemonList({
  searchQuery,
  selectedType,
}: UsePokemonListParams) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const catalog = useQuery({
    queryKey: ["pokemon-index", selectedType ?? "all"],
    queryFn: () =>
      selectedType
        ? fetchPokemonIdsByType(selectedType)
        : fetchPokemonCatalog(),
  });

  const filteredEntries = useMemo(
    () => filterEntries(catalog.data ?? [], normalizedQuery),
    [catalog.data, normalizedQuery],
  );

  const pages = useInfiniteQuery({
    queryKey: ["pokemon-list", selectedType ?? "all", normalizedQuery],
    enabled: catalog.isSuccess,
    initialPageParam: 0,
    queryFn: async ({ pageParam }): Promise<ListPage> => {
      const offset = pageParam as number;
      const slice = filteredEntries.slice(offset, offset + PAGE_SIZE);
      const items = slice.length
        ? await fetchPokemonSummariesBatch(slice.map((e) => e.id))
        : [];
      const next = offset + PAGE_SIZE;
      return { items, nextOffset: next < filteredEntries.length ? next : null };
    },
    getNextPageParam: (lastPage) => lastPage.nextOffset ?? undefined,
  });

  const items = useMemo(
    () => pages.data?.pages.flatMap((p) => p.items) ?? [],
    [pages.data],
  );

  const error = catalog.error
    ? catalog.error instanceof Error
      ? catalog.error.message
      : "Erro ao carregar lista de Pokémon."
    : pages.error
      ? pages.error instanceof Error
        ? pages.error.message
        : "Falha ao carregar os dados dos Pokémon."
      : null;

  const hasMore = !error && !!pages.hasNextPage;

  const loadMore = useCallback(() => {
    if (!hasMore || pages.isFetchingNextPage) return;
    void pages.fetchNextPage();
  }, [hasMore, pages]);

  const retry = useCallback(() => {
    if (catalog.isError) {
      void catalog.refetch();
    } else {
      void pages.refetch();
    }
  }, [catalog, pages]);

  return {
    items,
    totalCount: filteredEntries.length,
    isInitialLoading: catalog.isLoading || pages.isLoading,
    isLoadingMore: pages.isFetchingNextPage,
    hasMore,
    error,
    loadMore,
    retry,
  };
}
