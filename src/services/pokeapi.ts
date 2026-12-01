import { getOrFetch } from './cache';
import type {
  EvolutionNode,
  PokemonAbilityInfo,
  PokemonDetail,
  PokemonListEntry,
  PokemonMoveDetail,
  PokemonMoveRef,
  PokemonSummary,
  PokemonTypeName,
} from '../types/pokemon';
import {
  cleanFlavorText,
  extractIdFromUrl,
  formatPokemonName,
  formatStatLabel,
  getOfficialArtworkUrl,
  getSpriteUrl,
} from '../utils/formatters';

const BASE_URL = 'https://pokeapi.co/api/v2';
const MAX_NATIONAL_DEX = 1025;

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Erro ao consultar a PokéAPI (HTTP ${response.status}).`);
  }
  return response.json() as Promise<T>;
}

interface NamedResource {
  name: string;
  url: string;
}

interface RawFlavorEntry {
  flavor_text: string;
  language: { name: string };
  version?: { name: string };
  version_group?: { name: string };
}

interface RawNameEntry {
  name: string;
  language: { name: string };
}

interface RawEffectEntry {
  effect: string;
  short_effect: string;
  language: { name: string };
}

interface RawPokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: Array<{ slot: number; type: { name: PokemonTypeName } }>;
  stats: Array<{ base_stat: number; stat: { name: string } }>;
  abilities: Array<{ is_hidden: boolean; slot: number; ability: NamedResource }>;
  sprites: {
    front_default: string | null;
    other?: {
      'official-artwork'?: {
        front_default: string | null;
        front_shiny: string | null;
      };
    };
  };
  species: NamedResource;
  moves: Array<{
    move: NamedResource;
    version_group_details: Array<{
      level_learned_at: number;
      move_learn_method: { name: string };
    }>;
  }>;
}

interface RawSpecies {
  genera: Array<{ genus: string; language: { name: string } }>;
  flavor_text_entries: RawFlavorEntry[];
  evolution_chain: { url: string } | null;
}

interface RawEvolutionDetail {
  min_level: number | null;
  trigger: { name: string } | null;
  item: { name: string } | null;
  min_happiness: number | null;
  time_of_day: string;
  known_move_type: { name: string } | null;
}

interface RawEvolutionChainLink {
  species: NamedResource;
  evolution_details: RawEvolutionDetail[];
  evolves_to: RawEvolutionChainLink[];
}

interface RawEvolutionChainResponse {
  chain: RawEvolutionChainLink;
}

interface RawAbilityResponse {
  names: RawNameEntry[];
  flavor_text_entries: RawFlavorEntry[];
  effect_entries: RawEffectEntry[];
}

interface RawMoveResponse {
  id: number;
  name: string;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  damage_class: { name: 'physical' | 'special' | 'status' };
  type: { name: PokemonTypeName };
  names: RawNameEntry[];
  flavor_text_entries: RawFlavorEntry[];
  effect_entries: RawEffectEntry[];
}

function isPortuguese(lang: string): boolean {
  const lower = lang.toLowerCase();
  return lower === 'pt-br' || lower === 'pt';
}

function pickLocalizedFlavorText(entries: RawFlavorEntry[]): { text: string; language: 'pt' | 'en' } {
  const ptMatches = entries.filter((e) => isPortuguese(e.language.name) && e.flavor_text.trim().length > 0);
  if (ptMatches.length > 0) {
    return {
      text: cleanFlavorText(ptMatches[ptMatches.length - 1].flavor_text),
      language: 'pt',
    };
  }
  const enMatches = entries.filter((e) => e.language.name === 'en' && e.flavor_text.trim().length > 0);
  if (enMatches.length > 0) {
    return {
      text: cleanFlavorText(enMatches[enMatches.length - 1].flavor_text),
      language: 'en',
    };
  }
  return { text: 'Descrição indisponível.', language: 'en' };
}

function pickLocalizedName(entries: RawNameEntry[], fallbackSlug: string): string {
  const pt = entries.find((e) => isPortuguese(e.language.name));
  if (pt) return pt.name;
  const en = entries.find((e) => e.language.name === 'en');
  if (en) return en.name;
  return formatPokemonName(fallbackSlug);
}

function formatEvolutionTrigger(details: RawEvolutionDetail[]): string | null {
  if (!details || details.length === 0) return null;
  const d = details[0];
  if (d.min_level) return `Nv. ${d.min_level}`;
  if (d.item) return formatPokemonName(d.item.name);
  if (d.min_happiness) return d.time_of_day ? `Amizade (${d.time_of_day === 'day' ? 'Dia' : 'Noite'})` : 'Amizade';
  if (d.trigger?.name === 'trade') return 'Troca';
  if (d.known_move_type) return `Golpe ${formatPokemonName(d.known_move_type.name)}`;
  if (d.trigger?.name === 'level-up') return 'Subir nível';
  if (d.trigger) return formatPokemonName(d.trigger.name);
  return null;
}

function mapEvolutionLink(link: RawEvolutionChainLink): EvolutionNode {
  const id = extractIdFromUrl(link.species.url);
  return {
    id,
    name: link.species.name,
    artworkUrl: getOfficialArtworkUrl(id),
    triggerText: formatEvolutionTrigger(link.evolution_details),
    evolvesTo: link.evolves_to.map(mapEvolutionLink),
  };
}

function toPokemonSummary(raw: RawPokemon): PokemonSummary {
  const artwork =
    raw.sprites.other?.['official-artwork']?.front_default ??
    raw.sprites.front_default ??
    getOfficialArtworkUrl(raw.id);
  const shinyArtwork =
    raw.sprites.other?.['official-artwork']?.front_shiny ?? getOfficialArtworkUrl(raw.id, true);

  return {
    id: raw.id,
    name: raw.name,
    types: [...raw.types].sort((a, b) => a.slot - b.slot).map((t) => t.type.name),
    artworkUrl: artwork,
    spriteUrl: raw.sprites.front_default ?? getSpriteUrl(raw.id),
    shinyArtworkUrl: shinyArtwork,
  };
}

export async function fetchPokemonCatalog(): Promise<PokemonListEntry[]> {
  return getOrFetch<PokemonListEntry[]>('catalog:all', async () => {
    const res = await fetchJson<{ results: NamedResource[] }>(
      `${BASE_URL}/pokemon?limit=${MAX_NATIONAL_DEX}&offset=0`
    );
    return res.results.map((item) => ({
      id: extractIdFromUrl(item.url),
      name: item.name,
    }));
  });
}

export async function fetchPokemonIdsByType(type: PokemonTypeName): Promise<PokemonListEntry[]> {
  return getOrFetch<PokemonListEntry[]>(`type:${type}`, async () => {
    const res = await fetchJson<{ pokemon: Array<{ pokemon: NamedResource }> }>(
      `${BASE_URL}/type/${type}`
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

async function fetchRawPokemon(id: number): Promise<RawPokemon> {
  return getOrFetch<RawPokemon>(`pokemon-raw:${id}`, () =>
    fetchJson<RawPokemon>(`${BASE_URL}/pokemon/${id}`)
  );
}

export async function fetchPokemonSummary(id: number): Promise<PokemonSummary> {
  return getOrFetch<PokemonSummary>(`pokemon-summary:${id}`, async () => {
    const raw = await fetchRawPokemon(id);
    return toPokemonSummary(raw);
  });
}

export async function fetchPokemonSummariesBatch(ids: number[], concurrency = 8): Promise<PokemonSummary[]> {
  const results: PokemonSummary[] = new Array(ids.length);
  let cursor = 0;

  async function worker(): Promise<void> {
    while (cursor < ids.length) {
      const index = cursor++;
      results[index] = await fetchPokemonSummary(ids[index]);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, ids.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

async function fetchAbilityInfo(name: string, isHidden: boolean): Promise<PokemonAbilityInfo> {
  return getOrFetch<PokemonAbilityInfo>(`ability:${name}:${isHidden ? 'h' : 'n'}`, async () => {
    try {
      const raw = await fetchJson<RawAbilityResponse>(`${BASE_URL}/ability/${name}`);
      const displayName = pickLocalizedName(raw.names, name);
      const flavor = pickLocalizedFlavorText(raw.flavor_text_entries);

      if (flavor.text !== 'Descrição indisponível.') {
        return {
          name,
          displayName,
          isHidden,
          description: flavor.text,
          language: flavor.language,
        };
      }

      const ptEffect = raw.effect_entries.find((e) => isPortuguese(e.language.name));
      const enEffect = raw.effect_entries.find((e) => e.language.name === 'en');
      const fallbackEffect = ptEffect ?? enEffect;

      return {
        name,
        displayName,
        isHidden,
        description: fallbackEffect ? cleanFlavorText(fallbackEffect.short_effect || fallbackEffect.effect) : undefined,
        language: ptEffect ? 'pt' : 'en',
      };
    } catch {
      return {
        name,
        displayName: formatPokemonName(name),
        isHidden,
      };
    }
  });
}

export async function fetchPokemonDetail(id: number): Promise<PokemonDetail> {
  return getOrFetch<PokemonDetail>(`pokemon-detail:${id}`, async () => {
    const [rawPokemon, rawSpecies] = await Promise.all([
      fetchRawPokemon(id),
      getOrFetch<RawSpecies>(`species:${id}`, () =>
        fetchJson<RawSpecies>(`${BASE_URL}/pokemon-species/${id}`)
      ),
    ]);

    const summary = toPokemonSummary(rawPokemon);
    const descriptionData = pickLocalizedFlavorText(rawSpecies.flavor_text_entries);

    const ptGenus = rawSpecies.genera.find((g) => isPortuguese(g.language.name));
    const enGenus = rawSpecies.genera.find((g) => g.language.name === 'en');
    const genus = ptGenus?.genus ?? enGenus?.genus ?? 'Pokémon';

    let evolutionChain: EvolutionNode | null = null;
    if (rawSpecies.evolution_chain?.url) {
      const chainId = extractIdFromUrl(rawSpecies.evolution_chain.url);
      const rawChain = await getOrFetch<RawEvolutionChainResponse>(`evo-chain:${chainId}`, () =>
        fetchJson<RawEvolutionChainResponse>(rawSpecies.evolution_chain!.url)
      );
      evolutionChain = mapEvolutionLink(rawChain.chain);
    }

    const abilities = await Promise.all(
      [...rawPokemon.abilities]
        .sort((a, b) => a.slot - b.slot)
        .map((a) => fetchAbilityInfo(a.ability.name, a.is_hidden))
    );

    const movesMap = new Map<string, PokemonMoveRef>();
    for (const m of rawPokemon.moves) {
      const details = m.version_group_details;
      const levelUp = details.find((d) => d.move_learn_method.name === 'level-up');
      const chosen = levelUp ?? details[0];
      if (!chosen) continue;

      const existing = movesMap.get(m.move.name);
      if (!existing || (chosen.move_learn_method.name === 'level-up' && existing.learnMethod !== 'level-up')) {
        movesMap.set(m.move.name, {
          name: m.move.name,
          learnMethod: chosen.move_learn_method.name,
          levelLearnedAt: chosen.level_learned_at,
        });
      }
    }

    const moves = Array.from(movesMap.values()).sort((a, b) => {
      if (a.learnMethod === 'level-up' && b.learnMethod !== 'level-up') return -1;
      if (a.learnMethod !== 'level-up' && b.learnMethod === 'level-up') return 1;
      if (a.learnMethod === 'level-up' && b.learnMethod === 'level-up') {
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

export async function fetchMoveDetail(moveName: string): Promise<PokemonMoveDetail> {
  return getOrFetch<PokemonMoveDetail>(`move:${moveName}`, async () => {
    const raw = await fetchJson<RawMoveResponse>(`${BASE_URL}/move/${moveName}`);
    const displayName = pickLocalizedName(raw.names, raw.name);
    const flavor = pickLocalizedFlavorText(raw.flavor_text_entries);

    let description = flavor.text;
    let language: 'pt' | 'en' = flavor.language;

    if (description === 'Descrição indisponível.') {
      const ptEffect = raw.effect_entries.find((e) => isPortuguese(e.language.name));
      const enEffect = raw.effect_entries.find((e) => e.language.name === 'en');
      const chosen = ptEffect ?? enEffect;
      if (chosen) {
        description = cleanFlavorText(
          (chosen.short_effect || chosen.effect).replace(/\$effect_chance/g, '')
        );
        language = ptEffect ? 'pt' : 'en';
      }
    }

    return {
      id: raw.id,
      name: raw.name,
      displayName,
      type: raw.type.name,
      damageClass: raw.damage_class.name,
      power: raw.power,
      accuracy: raw.accuracy,
      pp: raw.pp,
      description,
      language,
    };
  });
}
