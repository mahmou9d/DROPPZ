// Lightweight stub used by admin components.
// Returns a Proxy so any nested access (e.g. t.adminui.loading) yields a string.
const makeProxy = (path: string[] = []): any =>
  new Proxy(() => path[path.length - 1] ?? "", {
    get: (_target, prop) => {
      if (prop === "toString" || prop === "valueOf" || typeof prop === "symbol") {
        return () => path[path.length - 1] ?? "";
      }
      return makeProxy([...path, String(prop)]);
    },
  });

export const useTranslation = () => {
  return { t: makeProxy() as any };
};
