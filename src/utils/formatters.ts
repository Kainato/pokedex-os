export function formatPokemonNumber(id: number): string {
  return `#${String(id).padStart(4, '0')}`;
}

export function formatPokemonName(name: string): string {
  return name
    .split('-')
    .map((part) => (part.length > 0 ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
}

export function extractIdFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  return match ? Number(match[1]) : 0;
}

export function getOfficialArtworkUrl(id: number, shiny = false): string {
  const base = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork';
  return shiny ? `${base}/shiny/${id}.png` : `${base}/${id}.png`;
}

export function getSpriteUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

export function cleanFlavorText(text: string): string {
  return text.replace(/[\f\n\r\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

export function formatStatLabel(statName: string): string {
  const labels: Record<string, string> = {
    hp: 'HP',
    attack: 'Ataque',
    defense: 'Defesa',
    'special-attack': 'Atq. Esp.',
    'special-defense': 'Def. Esp.',
    speed: 'Velocidade',
  };
  return labels[statName] ?? formatPokemonName(statName);
}

export function getStatColor(value: number): string {
  if (value >= 120) return '#22c55e';
  if (value >= 90) return '#84cc16';
  if (value >= 60) return '#eab308';
  if (value >= 40) return '#f97316';
  return '#ef4444';
}

export function formatLearnMethod(method: string, level: number): string {
  if (method === 'level-up') {
    return level > 0 ? `Nível ${level}` : 'Nível';
  }
  const map: Record<string, string> = {
    machine: 'TM / HM',
    egg: 'Ovo',
    tutor: 'Tutor',
  };
  return map[method] ?? formatPokemonName(method);
}
