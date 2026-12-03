import { useEffect, useState } from "react";
import { runViewTransition } from "../../../utils/viewTransition";

const PARAM = "pokemon";
const MODAL_STATE = { pokemonModal: true };

function readPokemonParam(): number | null {
  const raw = new URLSearchParams(window.location.search).get(PARAM);
  const id = raw ? Number(raw) : NaN;
  return Number.isInteger(id) && id >= 1 && id <= 1025 ? id : null;
}

function findVisibleArtwork(id: number): HTMLElement | null {
  const images = document.querySelectorAll<HTMLElement>(
    `img[data-art-id="${id}"]`,
  );
  return (
    Array.from(images).find((img) => img.getBoundingClientRect().width > 0) ??
    null
  );
}

export function usePokemonSelection() {
  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(
    readPokemonParam,
  );

  useEffect(() => {
    const onPopState = () => setSelectedPokemonId(readPokemonParam());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const handleSelectPokemon = (id: number) => {
    const url = new URL(window.location.href);
    url.searchParams.set(PARAM, String(id));
    window.history.pushState(MODAL_STATE, "", url);
    const card = findVisibleArtwork(id);
    runViewTransition(() => setSelectedPokemonId(id), {
      animateRoot: false,
      morph: card ? { from: card, name: `pokemon-art-${id}` } : null,
    });
  };

  const handleClosePokemon = () => {
    if (window.history.state?.pokemonModal) {
      window.history.back();
    } else {
      const url = new URL(window.location.href);
      url.searchParams.delete(PARAM);
      window.history.replaceState(null, "", url);
    }
    runViewTransition(() => setSelectedPokemonId(null), { animateRoot: false });
  };

  return {
    selectedPokemonId,
    handleSelectPokemon,
    handleClosePokemon,
  };
}
