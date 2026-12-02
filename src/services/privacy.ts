import type { PrivacyConsent } from "../types/privacy";

const CONSENT_KEY = "pokedex_privacy_consent_v1";
export const LEGAL_DOCUMENT_VERSION = "1.0 • 02/12/2026";

export function loadPrivacyConsent(): PrivacyConsent | null {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PrivacyConsent>;
    if (
      parsed.acceptedTerms !== true ||
      typeof parsed.acceptedAt !== "string" ||
      !["all", "essential"].includes(parsed.cookieChoice ?? "")
    ) {
      return null;
    }
    return parsed as PrivacyConsent;
  } catch {
    return null;
  }
}

export function savePrivacyConsent(consent: PrivacyConsent): void {
  localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
}

export function clearPrivacyConsent(): void {
  localStorage.removeItem(CONSENT_KEY);
}

export function exportLocalData(): void {
  const data: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith("pokedex_")) {
      try {
        data[key] = JSON.parse(localStorage.getItem(key) ?? "null");
      } catch {
        data[key] = localStorage.getItem(key);
      }
    }
  }

  const blob = new Blob(
    [JSON.stringify({ exportedAt: new Date().toISOString(), data }, null, 2)],
    {
      type: "application/json",
    },
  );
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `pokedexos-dados-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function clearAllLocalData(): void {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith("pokedex_")) keys.push(key);
  }
  keys.forEach((key) => localStorage.removeItem(key));
}
