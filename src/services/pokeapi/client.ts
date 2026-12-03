export const BASE_URL = "https://pokeapi.co/api/v2";
export const MAX_NATIONAL_DEX = 1025;

export async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Erro ao consultar a PokéAPI (HTTP ${response.status}).`);
  }
  return response.json() as Promise<T>;
}
