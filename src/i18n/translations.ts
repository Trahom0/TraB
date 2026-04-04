import arRaw from "../../TRANSLATIONS_AR.txt?raw";

type TranslationMap = Record<string, string>;

const parseTranslations = (raw: string): TranslationMap => {
  const map: TranslationMap = {};
  const lines = raw.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    if (!trimmed.startsWith("-")) continue;
    const parts = trimmed.slice(1).split("→");
    if (parts.length < 2) continue;
    const en = parts[0].trim();
    const ar = parts.slice(1).join("→").trim();
    if (en && ar) {
      map[en] = ar;
    }
  }
  return map;
};

export const arTranslations = parseTranslations(arRaw);
