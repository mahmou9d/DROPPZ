// Lightweight stub used by admin components.
// Returns the key as-is (no real i18n wired up yet).
export const useTranslation = () => {
  const t = (key: string, fallback?: string) => fallback ?? key;
  return { t };
};
