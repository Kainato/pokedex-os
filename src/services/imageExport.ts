import type { FavoritePokemon, PokemonDetail, PokemonSummary } from '../types/pokemon';
import { formatPokemonName, formatPokemonNumber, getStatColor } from '../utils/formatters';
import { getTypeStyle } from '../utils/typeColors';

function loadCorsImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:\s]+$/, '')}...`;
  }
  return lines;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Não foi possível gerar a imagem PNG.'));
    }, 'image/png');
  });
}

export async function exportPokemonCardImage(
  pokemon: PokemonDetail,
  shiny = false
): Promise<void> {
  const width = 900;
  const height = 1220;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponível neste navegador.');

  const primaryType = getTypeStyle(pokemon.types[0] ?? 'normal');
  const secondaryType = getTypeStyle(pokemon.types[1] ?? pokemon.types[0] ?? 'normal');

  // Card background
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, height);

  // Header gradient
  const grad = ctx.createLinearGradient(0, 0, width, 460);
  grad.addColorStop(0, primaryType.color);
  grad.addColorStop(1, secondaryType.color);
  ctx.fillStyle = grad;
  drawRoundedRect(ctx, 28, 28, width - 56, 420, 32);
  ctx.fill();

  // Subtle decorative Pokeball circle
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(width - 140, 210, 145, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(width - 140, 210, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Number & Name
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText(formatPokemonNumber(pokemon.id), 68, 92);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 54px Inter, system-ui, sans-serif';
  ctx.fillText(formatPokemonName(pokemon.name), 68, 154);

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '500 24px Inter, system-ui, sans-serif';
  ctx.fillText(pokemon.genus, 68, 194);

  // Type badges
  let badgeX = 68;
  for (const t of pokemon.types) {
    const ts = getTypeStyle(t);
    ctx.font = '700 22px Inter, system-ui, sans-serif';
    const textW = ctx.measureText(ts.labelPt).width;
    const pillW = textW + 40;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    drawRoundedRect(ctx, badgeX, 224, pillW, 44, 22);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(ts.labelPt, badgeX + 20, 253);
    badgeX += pillW + 14;
  }

  // Official Artwork
  const artworkUrl = shiny ? pokemon.shinyArtworkUrl : pokemon.artworkUrl;
  const img = await loadCorsImage(artworkUrl);
  if (img) {
    ctx.drawImage(img, width - 410, 82, 350, 350);
  }

  // Info panel
  ctx.fillStyle = '#1e293b';
  drawRoundedRect(ctx, 28, 474, width - 56, 718, 32);
  ctx.fill();

  // Metrics row (Height / Weight)
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px Inter, system-ui, sans-serif';
  ctx.fillText('ALTURA', 68, 534);
  ctx.fillText('PESO', 300, 534);
  ctx.fillText('HABILIDADES', 520, 534);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 30px Inter, system-ui, sans-serif';
  ctx.fillText(`${pokemon.heightMeters.toFixed(1)} m`, 68, 574);
  ctx.fillText(`${pokemon.weightKg.toFixed(1)} kg`, 300, 574);
  ctx.font = '600 22px Inter, system-ui, sans-serif';
  const abilitiesText = pokemon.abilities.map((a) => a.displayName).slice(0, 2).join(', ');
  ctx.fillText(abilitiesText, 520, 572, 310);

  // Description
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 20px Inter, system-ui, sans-serif';
  ctx.fillText(`DESCRIÇÃO (${pokemon.descriptionLanguage.toUpperCase()})`, 68, 642);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '400 23px Inter, system-ui, sans-serif';
  const descLines = wrapLines(ctx, pokemon.description, width - 136, 3);
  descLines.forEach((line, idx) => {
    ctx.fillText(line, 68, 680 + idx * 34);
  });

  // Base Stats
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 20px Inter, system-ui, sans-serif';
  ctx.fillText('STATS BASE', 68, 815);

  let statY = 858;
  for (const stat of pokemon.stats) {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 21px Inter, system-ui, sans-serif';
    ctx.fillText(stat.label, 68, statY);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.fillText(String(stat.baseStat).padStart(3, ' '), 215, statY);

    const barX = 285;
    const barW = 545;
    const barH = 16;
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, barX, statY - 15, barW, barH, 8);
    ctx.fill();

    const pct = Math.min(1, stat.baseStat / 180);
    ctx.fillStyle = getStatColor(stat.baseStat);
    drawRoundedRect(ctx, barX, statY - 15, Math.max(12, barW * pct), barH, 8);
    ctx.fill();

    statY += 48;
  }

  // Footer
  ctx.fillStyle = '#64748b';
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  ctx.fillText('Pokédex • Dados públicos via PokéAPI', 68, 1164);

  const blob = await canvasToBlob(canvas);
  const suffix = shiny ? '-shiny' : '';
  triggerDownload(
    blob,
    `pokedex-${String(pokemon.id).padStart(4, '0')}-${pokemon.name}${suffix}.png`
  );
}

export async function exportOfficialArtworkImage(
  pokemon: PokemonSummary,
  shiny = false
): Promise<void> {
  const url = shiny ? pokemon.shinyArtworkUrl : pokemon.artworkUrl;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Falha ao baixar a imagem oficial.');
  }
  const blob = await response.blob();
  const suffix = shiny ? '-shiny' : '';
  triggerDownload(
    blob,
    `${String(pokemon.id).padStart(4, '0')}-${pokemon.name}${suffix}.png`
  );
}

export async function exportFavoritesPosterImage(favorites: FavoritePokemon[]): Promise<void> {
  if (favorites.length === 0) {
    throw new Error('Adicione pelo menos um Pokémon aos favoritos para exportar.');
  }

  const cols = Math.min(4, Math.max(2, Math.ceil(Math.sqrt(favorites.length))));
  const rows = Math.ceil(favorites.length / cols);
  const cellW = 240;
  const cellH = 260;
  const padding = 36;
  const headerH = 100;

  const width = padding * 2 + cols * cellW + (cols - 1) * 18;
  const height = headerH + padding + rows * cellH + (rows - 1) * 18;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponível.');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 36px Inter, system-ui, sans-serif';
  ctx.fillText('Meus Pokémon Favoritos', padding, 58);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  ctx.fillText(`${favorites.length} Pokémon salvos • Pokédex`, padding, 88);

  const images = await Promise.all(favorites.map((fav) => loadCorsImage(fav.artworkUrl)));

  favorites.forEach((fav, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = padding + col * (cellW + 18);
    const y = headerH + row * (cellH + 18);
    const typeStyle = getTypeStyle(fav.types[0] ?? 'normal');

    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, x, y, cellW, cellH, 20);
    ctx.fill();

    ctx.fillStyle = typeStyle.bgSoft;
    drawRoundedRect(ctx, x, y, cellW, 160, 20);
    ctx.fill();

    const img = images[idx];
    if (img) {
      ctx.drawImage(img, x + 48, y + 14, 144, 144);
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillText(formatPokemonNumber(fav.id), x + 16, y + 190);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 20px Inter, system-ui, sans-serif';
    ctx.fillText(formatPokemonName(fav.name), x + 16, y + 218, cellW - 32);

    ctx.fillStyle = typeStyle.color;
    ctx.font = '600 14px Inter, system-ui, sans-serif';
    ctx.fillText(fav.types.map((t) => getTypeStyle(t).labelPt).join(' • '), x + 16, y + 242, cellW - 32);
  });

  const blob = await canvasToBlob(canvas);
  triggerDownload(blob, `pokedex-favoritos-${favorites.length}.png`);
}
