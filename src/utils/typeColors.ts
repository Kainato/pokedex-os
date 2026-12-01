import type { PokemonTypeName } from '../types/pokemon';

export interface TypeStyle {
  labelPt: string;
  color: string;
  bgSoft: string;
  textOnBadge: string;
}

export const POKEMON_TYPES: PokemonTypeName[] = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
];

export const TYPE_STYLES: Record<PokemonTypeName, TypeStyle> = {
  normal: { labelPt: 'Normal', color: '#9ca3af', bgSoft: 'rgba(156, 163, 175, 0.16)', textOnBadge: '#111827' },
  fire: { labelPt: 'Fogo', color: '#ef4444', bgSoft: 'rgba(239, 68, 68, 0.16)', textOnBadge: '#ffffff' },
  water: { labelPt: 'Água', color: '#3b82f6', bgSoft: 'rgba(59, 130, 246, 0.16)', textOnBadge: '#ffffff' },
  electric: { labelPt: 'Elétrico', color: '#eab308', bgSoft: 'rgba(234, 179, 8, 0.18)', textOnBadge: '#111827' },
  grass: { labelPt: 'Planta', color: '#22c55e', bgSoft: 'rgba(34, 197, 94, 0.16)', textOnBadge: '#ffffff' },
  ice: { labelPt: 'Gelo', color: '#06b6d4', bgSoft: 'rgba(6, 182, 212, 0.16)', textOnBadge: '#083344' },
  fighting: { labelPt: 'Lutador', color: '#dc2626', bgSoft: 'rgba(220, 38, 38, 0.16)', textOnBadge: '#ffffff' },
  poison: { labelPt: 'Venenoso', color: '#a855f7', bgSoft: 'rgba(168, 85, 247, 0.16)', textOnBadge: '#ffffff' },
  ground: { labelPt: 'Terrestre', color: '#d97706', bgSoft: 'rgba(217, 119, 6, 0.16)', textOnBadge: '#ffffff' },
  flying: { labelPt: 'Voador', color: '#818cf8', bgSoft: 'rgba(129, 140, 248, 0.16)', textOnBadge: '#ffffff' },
  psychic: { labelPt: 'Psíquico', color: '#ec4899', bgSoft: 'rgba(236, 72, 153, 0.16)', textOnBadge: '#ffffff' },
  bug: { labelPt: 'Inseto', color: '#84cc16', bgSoft: 'rgba(132, 204, 22, 0.16)', textOnBadge: '#1a2e05' },
  rock: { labelPt: 'Pedra', color: '#a16207', bgSoft: 'rgba(161, 98, 7, 0.16)', textOnBadge: '#ffffff' },
  ghost: { labelPt: 'Fantasma', color: '#7c3aed', bgSoft: 'rgba(124, 58, 237, 0.16)', textOnBadge: '#ffffff' },
  dragon: { labelPt: 'Dragão', color: '#4f46e5', bgSoft: 'rgba(79, 70, 229, 0.16)', textOnBadge: '#ffffff' },
  dark: { labelPt: 'Sombrio', color: '#475569', bgSoft: 'rgba(71, 85, 105, 0.2)', textOnBadge: '#ffffff' },
  steel: { labelPt: 'Aço', color: '#64748b', bgSoft: 'rgba(100, 116, 139, 0.16)', textOnBadge: '#ffffff' },
  fairy: { labelPt: 'Fada', color: '#f472b6', bgSoft: 'rgba(244, 114, 182, 0.16)', textOnBadge: '#500724' },
};

export function getTypeStyle(type: string): TypeStyle {
  return TYPE_STYLES[type as PokemonTypeName] ?? TYPE_STYLES.normal;
}
