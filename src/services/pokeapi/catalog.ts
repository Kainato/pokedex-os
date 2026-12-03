import type { PokemonListEntry, PokemonTypeName } from "../../types/pokemon";
import { extractIdFromUrl } from "../../utils/formatters";
import { getOrFetch } from "../cache";
import { BASE_URL, MAX_NATIONAL_DEX, fetchJson } from "./client";
import type { NamedResource } from "./dto";

export async function fetchPokemonCatalog(): Promise<PokemonListEntry[]> {
  return getOrFetch<PokemonListEntry[]>("catalog:all", async () => {
    const res = await fetchJson<{ results: NamedResource[] }>(
      `${BASE_URL}/pokemon?limit=${MAX_NATIONAL_DEX}&offset=0`,
    );
    return res.results.map((item) => ({
      id: extractIdFromUrl(item.url),
      name: item.name,
    }));
  });
}

export async function fetchPokemonIdsByType(
  type: PokemonTypeName,
): Promise<PokemonListEntry[]> {
  return getOrFetch<PokemonListEntry[]>(`type:${type}`, async () => {
    const res = await fetchJson<{ pokemon: Array<{ pokemon: NamedResource }> }>(
      `${BASE_URL}/type/${type}`,
    );
    const seen = new Set<number>();
    const entries: PokemonListEntry[] = [];
    for (const item of res.pokemon) {
      const id = extractIdFromUrl(item.pokemon.url);
      if (id > 0 && id <= MAX_NATIONAL_DEX && !seen.has(id)) {
        seen.add(id);
        entries.push({ id, name: item.pokemon.name });
      }
    }
    return entries.sort((a, b) => a.id - b.id);
  });
}
