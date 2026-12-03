import type { PokemonMoveDetail } from "../../types/pokemon";
import { cleanFlavorText } from "../../utils/formatters";
import { getOrFetch } from "../cache";
import { BASE_URL, fetchJson } from "./client";
import type { RawMoveResponse } from "./dto";
import {
    isPortuguese,
    pickLocalizedFlavorText,
    pickLocalizedName,
} from "./mappers";

export async function fetchMoveDetail(
  moveName: string,
): Promise<PokemonMoveDetail> {
  return getOrFetch<PokemonMoveDetail>(`move:${moveName}`, async () => {
    const raw = await fetchJson<RawMoveResponse>(
      `${BASE_URL}/move/${moveName}`,
    );
    const displayName = pickLocalizedName(raw.names, raw.name);
    const flavor = pickLocalizedFlavorText(raw.flavor_text_entries);

    let description = flavor.text;
    let language: "pt" | "en" = flavor.language;

    if (description === "Descrição indisponível.") {
      const ptEffect = raw.effect_entries.find((e) =>
        isPortuguese(e.language.name),
      );
      const enEffect = raw.effect_entries.find((e) => e.language.name === "en");
      const chosen = ptEffect ?? enEffect;
      if (chosen) {
        description = cleanFlavorText(
          (chosen.short_effect || chosen.effect).replace(
            /\$effect_chance/g,
            "",
          ),
        );
        language = ptEffect ? "pt" : "en";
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
