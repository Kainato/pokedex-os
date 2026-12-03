import type { EvolutionNode, PokemonSummary } from "../../types/pokemon";
import {
    cleanFlavorText,
    extractIdFromUrl,
    formatPokemonName,
    getOfficialArtworkUrl,
    getSpriteUrl,
} from "../../utils/formatters";
import type {
    RawEvolutionChainLink,
    RawEvolutionDetail,
    RawFlavorEntry,
    RawNameEntry,
    RawPokemon,
} from "./dto";

export function isPortuguese(lang: string): boolean {
  const lower = lang.toLowerCase();
  return lower === "pt-br" || lower === "pt";
}

export function pickLocalizedFlavorText(entries: RawFlavorEntry[]): {
  text: string;
  language: "pt" | "en";
} {
  const ptMatches = entries.filter(
    (e) => isPortuguese(e.language.name) && e.flavor_text.trim().length > 0,
  );
  if (ptMatches.length > 0) {
    return {
      text: cleanFlavorText(ptMatches[ptMatches.length - 1].flavor_text),
      language: "pt",
    };
  }
  const enMatches = entries.filter(
    (e) => e.language.name === "en" && e.flavor_text.trim().length > 0,
  );
  if (enMatches.length > 0) {
    return {
      text: cleanFlavorText(enMatches[enMatches.length - 1].flavor_text),
      language: "en",
    };
  }
  return { text: "Descrição indisponível.", language: "en" };
}

export function pickLocalizedName(
  entries: RawNameEntry[],
  fallbackSlug: string,
): string {
  const pt = entries.find((e) => isPortuguese(e.language.name));
  if (pt) return pt.name;
  const en = entries.find((e) => e.language.name === "en");
  if (en) return en.name;
  return formatPokemonName(fallbackSlug);
}

function formatEvolutionTrigger(details: RawEvolutionDetail[]): string | null {
  if (!details || details.length === 0) return null;
  const d = details[0];
  if (d.min_level) return `Nv. ${d.min_level}`;
  if (d.item) return formatPokemonName(d.item.name);
  if (d.min_happiness)
    return d.time_of_day
      ? `Amizade (${d.time_of_day === "day" ? "Dia" : "Noite"})`
      : "Amizade";
  if (d.trigger?.name === "trade") return "Troca";
  if (d.known_move_type)
    return `Golpe ${formatPokemonName(d.known_move_type.name)}`;
  if (d.trigger?.name === "level-up") return "Subir nível";
  if (d.trigger) return formatPokemonName(d.trigger.name);
  return null;
}

export function mapEvolutionLink(link: RawEvolutionChainLink): EvolutionNode {
  const id = extractIdFromUrl(link.species.url);
  return {
    id,
    name: link.species.name,
    artworkUrl: getOfficialArtworkUrl(id),
    triggerText: formatEvolutionTrigger(link.evolution_details),
    evolvesTo: link.evolves_to.map(mapEvolutionLink),
  };
}

export function toPokemonSummary(raw: RawPokemon): PokemonSummary {
  const artwork =
    raw.sprites.other?.["official-artwork"]?.front_default ??
    raw.sprites.front_default ??
    getOfficialArtworkUrl(raw.id);
  const shinyArtwork =
    raw.sprites.other?.["official-artwork"]?.front_shiny ??
    getOfficialArtworkUrl(raw.id, true);

  return {
    id: raw.id,
    name: raw.name,
    types: [...raw.types]
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name),
    artworkUrl: artwork,
    spriteUrl: raw.sprites.front_default ?? getSpriteUrl(raw.id),
    shinyArtworkUrl: shinyArtwork,
  };
}
