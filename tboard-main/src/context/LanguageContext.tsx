import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { arTranslations } from "../i18n/translations";

type Language = "en" | "ar";

interface LanguageContextValue {
  language: Language;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

const STORAGE_KEY = "trahom_language";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "ar" ? "ar" : "en";
  });
  const originalTextMap = useRef(new WeakMap<Node, string>());
  const observerRef = useRef<MutationObserver | null>(null);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => (prev === "en" ? "ar" : "en"));
  };

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language);
  }, [language]);

  useEffect(() => {
    const root = document.getElementById("root");
    if (!root) return;

    const translateTextNode = (node: Node, toArabic: boolean) => {
      if (node.nodeType !== Node.TEXT_NODE) return;
      const text = node.textContent ?? "";
      const trimmed = text.trim();
      if (!trimmed) return;

      if (toArabic) {
        if (!originalTextMap.current.has(node)) {
          originalTextMap.current.set(node, text);
        }
        const translated = arTranslations[trimmed];
        if (translated) {
          node.textContent = text.replace(trimmed, translated);
        }
      } else {
        const original = originalTextMap.current.get(node);
        if (original !== undefined) {
          node.textContent = original;
        }
      }
    };

    const translateAttributes = (el: Element, toArabic: boolean) => {
      const attrs = ["placeholder", "title", "aria-label", "alt"];
      for (const attr of attrs) {
        const value = el.getAttribute(attr);
        if (!value) continue;
        if (toArabic) {
          if (!el.hasAttribute(`data-i18n-${attr}`)) {
            el.setAttribute(`data-i18n-${attr}`, value);
          }
          const translated = arTranslations[value];
          if (translated) {
            el.setAttribute(attr, translated);
          }
        } else {
          const original = el.getAttribute(`data-i18n-${attr}`);
          if (original) {
            el.setAttribute(attr, original);
          }
        }
      }
    };

    const walk = (node: Node, toArabic: boolean) => {
      translateTextNode(node, toArabic);
      if (node.nodeType === Node.ELEMENT_NODE) {
        translateAttributes(node as Element, toArabic);
      }
      node.childNodes.forEach((child) => walk(child, toArabic));
    };

    const applyTranslations = (toArabic: boolean) => {
      walk(root, toArabic);
    };

    applyTranslations(language === "ar");

    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach((node) => {
          walk(node, language === "ar");
        });
      }
    });

    observerRef.current.observe(root, { childList: true, subtree: true });

    return () => {
      observerRef.current?.disconnect();
    };
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      toggleLanguage,
      setLanguage,
    }),
    [language]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
