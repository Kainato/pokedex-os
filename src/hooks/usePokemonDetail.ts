import { useCallback, useEffect, useState } from "react";
import { fetchMoveDetail, fetchPokemonDetail } from "../services/pokeapi";
import type { PokemonDetail, PokemonMoveDetail } from "../types/pokemon";

const MOVES_BATCH = 8;

export function usePokemonDetail(
  pokemonId: number | null,
  initialDetail: PokemonDetail | null = null,
) {
  const [detail, setDetail] = useState<PokemonDetail | null>(initialDetail);
  const [isLoading, setIsLoading] = useState(
    pokemonId !== null && initialDetail === null,
  );
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const [loadedMoves, setLoadedMoves] = useState<PokemonMoveDetail[]>([]);
  const [isMovesLoading, setIsMovesLoading] = useState(false);
  const [movesError, setMovesError] = useState<string | null>(null);

  useEffect(() => {
    if (pokemonId === null) {
      setDetail(null);
      setLoadedMoves([]);
      setError(null);
      return;
    }

    if (initialDetail?.id === pokemonId) {
      setDetail(initialDetail);
      setIsLoading(false);
      setError(null);
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);
    setLoadedMoves([]);
    setMovesError(null);

    fetchPokemonDetail(pokemonId)
      .then((data) => {
        if (!active) return;
        setDetail(data);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Erro ao carregar detalhes do Pokémon.",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pokemonId, initialDetail, retryCount]);

  // Load initial batch of moves once detail arrives
  useEffect(() => {
    if (!detail || detail.moves.length === 0) return;

    let active = true;
    const firstBatch = detail.moves.slice(0, MOVES_BATCH);
    setIsMovesLoading(true);
    setMovesError(null);

    Promise.all(firstBatch.map((m) => fetchMoveDetail(m.name)))
      .then((movesData) => {
        if (!active) return;
        setLoadedMoves(movesData);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setMovesError(
          err instanceof Error ? err.message : "Erro ao carregar golpes.",
        );
      })
      .finally(() => {
        if (active) setIsMovesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [detail]);

  const loadMoreMoves = useCallback(async () => {
    if (!detail || isMovesLoading) return;
    const nextBatch = detail.moves.slice(
      loadedMoves.length,
      loadedMoves.length + MOVES_BATCH,
    );
    if (nextBatch.length === 0) return;

    setIsMovesLoading(true);
    setMovesError(null);
    try {
      const more = await Promise.all(
        nextBatch.map((m) => fetchMoveDetail(m.name)),
      );
      setLoadedMoves((prev) => [...prev, ...more]);
    } catch (err: unknown) {
      setMovesError(
        err instanceof Error ? err.message : "Erro ao carregar mais golpes.",
      );
    } finally {
      setIsMovesLoading(false);
    }
  }, [detail, isMovesLoading, loadedMoves.length]);

  const retry = useCallback(() => {
    setRetryCount((c) => c + 1);
  }, []);

  return {
    detail,
    isLoading,
    error,
    retry,
    loadedMoves,
    isMovesLoading,
    movesError,
    hasMoreMoves: detail ? loadedMoves.length < detail.moves.length : false,
    loadMoreMoves,
  };
}
