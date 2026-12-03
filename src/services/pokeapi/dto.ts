import type { PokemonTypeName } from "../../types/pokemon";

// Shapes of raw PokéAPI responses; never exposed to components.

export interface NamedResource {
  name: string;
  url: string;
}

export interface RawFlavorEntry {
  flavor_text: string;
  language: { name: string };
  version?: { name: string };
  version_group?: { name: string };
}

export interface RawNameEntry {
  name: string;
  language: { name: string };
}

export interface RawEffectEntry {
  effect: string;
  short_effect: string;
  language: { name: string };
}

export interface RawPokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: Array<{ slot: number; type: { name: PokemonTypeName } }>;
  stats: Array<{ base_stat: number; stat: { name: string } }>;
  abilities: Array<{
    is_hidden: boolean;
    slot: number;
    ability: NamedResource;
  }>;
  sprites: {
    front_default: string | null;
    other?: {
      "official-artwork"?: {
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

export interface RawSpecies {
  genera: Array<{ genus: string; language: { name: string } }>;
  flavor_text_entries: RawFlavorEntry[];
  evolution_chain: { url: string } | null;
}

export interface RawEvolutionDetail {
  min_level: number | null;
  trigger: { name: string } | null;
  item: { name: string } | null;
  min_happiness: number | null;
  time_of_day: string;
  known_move_type: { name: string } | null;
}

export interface RawEvolutionChainLink {
  species: NamedResource;
  evolution_details: RawEvolutionDetail[];
  evolves_to: RawEvolutionChainLink[];
}

export interface RawEvolutionChainResponse {
  chain: RawEvolutionChainLink;
}

export interface RawAbilityResponse {
  names: RawNameEntry[];
  flavor_text_entries: RawFlavorEntry[];
  effect_entries: RawEffectEntry[];
}

export interface RawMoveResponse {
  id: number;
  name: string;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  damage_class: { name: "physical" | "special" | "status" };
  type: { name: PokemonTypeName };
  names: RawNameEntry[];
  flavor_text_entries: RawFlavorEntry[];
  effect_entries: RawEffectEntry[];
}
