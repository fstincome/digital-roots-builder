import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import en from "./locales/en.json";
import fr from "./locales/fr.json";
import sw from "./locales/sw.json";
import de from "./locales/de.json";
import es from "./locales/es.json";
import it from "./locales/it.json";
import ja from "./locales/ja.json";
import { countryTranslations } from "./countryTranslations";
import { productTranslations } from "./productTranslations";
import { pageEditorTranslations } from "./pageEditorTranslations";
import { partnerTranslations } from "./partnerTranslations";

export const originalTranslations = {
  en: { ...en, countries: countryTranslations.en, pageEditor: pageEditorTranslations.en, products: productTranslations.en, partners: partnerTranslations.en },
  fr: { ...fr, countries: countryTranslations.fr, pageEditor: pageEditorTranslations.fr, products: productTranslations.fr, partners: partnerTranslations.fr },
  sw: { ...sw, countries: countryTranslations.sw, pageEditor: pageEditorTranslations.sw, products: productTranslations.sw, partners: partnerTranslations.sw },
  de: { ...de, countries: countryTranslations.de, pageEditor: pageEditorTranslations.de, products: productTranslations.de, partners: partnerTranslations.de },
  es: { ...es, countries: countryTranslations.es, pageEditor: pageEditorTranslations.es, products: productTranslations.es, partners: partnerTranslations.es },
  it: { ...it, countries: countryTranslations.it, pageEditor: pageEditorTranslations.it, products: productTranslations.it, partners: partnerTranslations.it },
  ja: { ...ja, countries: countryTranslations.ja, pageEditor: pageEditorTranslations.ja, products: productTranslations.ja, partners: partnerTranslations.ja },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: structuredClone(originalTranslations.en) },
      fr: { translation: structuredClone(originalTranslations.fr) },
      sw: { translation: structuredClone(originalTranslations.sw) },
      de: { translation: structuredClone(originalTranslations.de) },
      es: { translation: structuredClone(originalTranslations.es) },
      it: { translation: structuredClone(originalTranslations.it) },
      ja: { translation: structuredClone(originalTranslations.ja) },
    },
    fallbackLng: "en",
    react: { bindI18nStore: "added removed" },
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
    },
  });

export default i18n;
