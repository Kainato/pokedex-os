import type {
    EvolutionNode,
    PokemonAbilityInfo,
    PokemonDetail,
    PokemonMoveRef,
    PokemonSummary,
} from "../../types/pokemon";
import {
    cleanFlavorText,
    extractIdFromUrl,
    formatPokemonName,
    formatStatLabel,
} from "../../utils/formatters";
import { getOrFetch } from "../cache";
import { BASE_URL, fetchJson } from "./client";
import type {
    RawAbilityResponse,
    RawEvolutionChainResponse,
    RawPokemon,
    RawSpecies,
} from "./dto";
import {
    isPortuguese,
    mapEvolutionLink,
    pickLocalizedFlavorText,
    pickLocalizedName,
    toPokemonSummary,
} from "./mappers";

async function fetchRawPokemon(id: number): Promise<RawPokemon> {
  return getOrFetch<RawPokemon>(`pokemon-raw:${id}`, () =>
    fetchJson<RawPokemon>(`${BASE_URL}/pokemon/${id}`),
  );
}

export async function fetchPokemonSummary(id: number): Promise<PokemonSummary> {
  return getOrFetch<PokemonSummary>(`pokemon-summary:${id}`, async () => {
    const raw = await fetchRawPokemon(id);
    return toPokemonSummary(raw);
  });
}

export async function fetchPokemonSummariesBatch(
  ids: number[],
  concurrency = 8,
): Promise<PokemonSummary[]> {
  const results: PokemonSummary[] = new Array(ids.length);
  let cursor = 0;

  async function worker(): Promise<void> {
    while (cursor < ids.length) {
      const index = cursor++;
      results[index] = await fetchPokemonSummary(ids[index]);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, ids.length) },
    () => worker(),
  );
  await Promise.all(workers);
  return results;
}

async function fetchAbilityInfo(
  name: string,
  isHidden: boolean,
): Promise<PokemonAbilityInfo> {
  return getOrFetch<PokemonAbilityInfo>(
    `ability:${name}:${isHidden ? "h" : "n"}`,
    async () => {
      try {
        const raw = await fetchJson<RawAbilityResponse>(
          `${BASE_URL}/ability/${name}`,
        );
        const displayName = pickLocalizedName(raw.names, name);
        const flavor = pickLocalizedFlavorText(raw.flavor_text_entries);

        if (flavor.text !== "Descrição indisponível.") {
          return {
            name,
            displayName,
            isHidden,
            description: flavor.text,
            language: flavor.language,
          };
        }

        const ptEffect = raw.effect_entries.find((e) =>
          isPortuguese(e.language.name),
        );
        const enEffect = raw.effect_entries.find(
          (e) => e.language.name === "en",
        );
        const fallbackEffect = ptEffect ?? enEffect;

        return {
          name,
          displayName,
          isHidden,
          description: fallbackEffect
            ? cleanFlavorText(
                fallbackEffect.short_effect || fallbackEffect.effect,
              )
            : undefined,
          language: ptEffect ? "pt" : "en",
        };
      } catch {
        return {
          name,
          displayName: formatPokemonName(name),
          isHidden,
        };
      }
    },
  );
}

export async function fetchPokemonDetail(id: number): Promise<PokemonDetail> {
  return getOrFetch<PokemonDetail>(`pokemon-detail:${id}`, async () => {
    const [rawPokemon, rawSpecies] = await Promise.all([
      fetchRawPokemon(id),
      getOrFetch<RawSpecies>(`species:${id}`, () =>
        fetchJson<RawSpecies>(`${BASE_URL}/pokemon-species/${id}`),
      ),
    ]);

    const summary = toPokemonSummary(rawPokemon);
    const descriptionData = pickLocalizedFlavorText(
      rawSpecies.flavor_text_entries,
    );

    const ptGenus = rawSpecies.genera.find((g) =>
      isPortuguese(g.language.name),
    );
    const enGenus = rawSpecies.genera.find((g) => g.language.name === "en");
    const genus = ptGenus?.genus ?? enGenus?.genus ?? "Pokémon";

    const evolutionUrl = rawSpecies.evolution_chain?.url;
    const evolutionPromise: Promise<EvolutionNode | null> = evolutionUrl
      ? getOrFetch<RawEvolutionChainResponse>(
          `evo-chain:${extractIdFromUrl(evolutionUrl)}`,
          () => fetchJson<RawEvolutionChainResponse>(evolutionUrl),
        ).then((rawChain) => mapEvolutionLink(rawChain.chain))
      : Promise.resolve(null);

    const abilitiesPromise = Promise.all(
      [...rawPokemon.abilities]
        .sort((a, b) => a.slot - b.slot)
        .map((a) => fetchAbilityInfo(a.ability.name, a.is_hidden)),
    );

    const [evolutionChain, abilities] = await Promise.all([
      evolutionPromise,
      abilitiesPromise,
    ]);

    const movesMap = new Map<string, PokemonMoveRef>();
    for (const m of rawPokemon.moves) {
      const details = m.version_group_details;
      const levelUp = details.find(
        (d) => d.move_learn_method.name === "level-up",
      );
      const chosen = levelUp ?? details[0];
      if (!chosen) continue;

      const existing = movesMap.get(m.move.name);
      if (
        !existing ||
        (chosen.move_learn_method.name === "level-up" &&
          existing.learnMethod !== "level-up")
      ) {
        movesMap.set(m.move.name, {
          name: m.move.name,
          learnMethod: chosen.move_learn_method.name,
          levelLearnedAt: chosen.level_learned_at,
        });
      }
    }

    const moves = Array.from(movesMap.values()).sort((a, b) => {
      if (a.learnMethod === "level-up" && b.learnMethod !== "level-up")
        return -1;
      if (a.learnMethod !== "level-up" && b.learnMethod === "level-up")
        return 1;
      if (a.learnMethod === "level-up" && b.learnMethod === "level-up") {
        return a.levelLearnedAt - b.levelLearnedAt;
      }
      return a.name.localeCompare(b.name);
    });

    return {
      ...summary,
      heightMeters: rawPokemon.height / 10,
      weightKg: rawPokemon.weight / 10,
      genus,
      description: descriptionData.text,
      descriptionLanguage: descriptionData.language,
      stats: rawPokemon.stats.map((s) => ({
        name: s.stat.name,
        label: formatStatLabel(s.stat.name),
        baseStat: s.base_stat,
      })),
      abilities,
      moves,
      evolutionChain,
    };
  });
}
