export type PokemonTypeName =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export interface PokemonListEntry {
  id: number;
  name: string;
}

export interface PokemonStat {
  name: string;
  label: string;
  baseStat: number;
}

export interface PokemonAbilityInfo {
  name: string;
  displayName: string;
  isHidden: boolean;
  description?: string;
  language?: 'pt' | 'en';
}

export interface PokemonMoveRef {
  name: string;
  learnMethod: string;
  levelLearnedAt: number;
}

export interface PokemonMoveDetail {
  id: number;
  name: string;
  displayName: string;
  type: PokemonTypeName;
  damageClass: 'physical' | 'special' | 'status';
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  description: string;
  language: 'pt' | 'en';
}

export interface PokemonSummary {
  id: number;
  name: string;
  types: PokemonTypeName[];
  artworkUrl: string;
  spriteUrl: string;
  shinyArtworkUrl: string;
}

export interface EvolutionNode {
  id: number;
  name: string;
  artworkUrl: string;
  triggerText: string | null;
  evolvesTo: EvolutionNode[];
}

export interface PokemonDetail extends PokemonSummary {
  heightMeters: number;
  weightKg: number;
  genus: string;
  description: string;
  descriptionLanguage: 'pt' | 'en';
  stats: PokemonStat[];
  abilities: PokemonAbilityInfo[];
  moves: PokemonMoveRef[];
  evolutionChain: EvolutionNode | null;
}

export interface FavoritePokemon {
  id: number;
  name: string;
  types: PokemonTypeName[];
  artworkUrl: string;
  addedAt: number;
}
