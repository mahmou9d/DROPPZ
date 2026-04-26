/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Product as ApiProduct, Variant } from "@/type/type";
import type { Product as UiProduct } from "@/lib/products";
import placeholder from "@/assets/product-1.jpg";

/**
 * Use the variant's `volume` directly as the displayed "size".
 * The API may return values like "50ml", "100ml", "S", "M", etc.
 * We keep the original string and just trim it.
 */
const sizeFromVolume = (v?: string): string => {
  if (!v) return "";
  return String(v).trim();
};

const firstImage = (variants?: Variant[], thumbnail?: string | null) => {
  if (thumbnail) return thumbnail;
  for (const v of variants || []) {
    const imgs = v.images as any[];
    if (!imgs || !imgs.length) continue;
    const first = imgs[0];
    if (typeof first === "string") return first;
    if (first?.url) return first.url;
  }
  return placeholder;
};

export const adaptProduct = (p: ApiProduct): UiProduct & {
  apiId: number;
  variants?: Variant[];
} => {
  const variants = p.variants || [];
  const lowest = parseFloat(p.lowest_price || p.price || "0") || 0;
  const highest = parseFloat(p.highest_price || "0") || 0;

  // Collect unique sizes (volumes) from variants
  const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
  const seen = new Set<string>();
  const sizes: string[] = [];
  for (const v of variants) {
    const s = sizeFromVolume(v.volume).toUpperCase();
    if (s && !seen.has(s)) {
      seen.add(s);
      sizes.push(s);
    }
  }
  sizes.sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a);
    const ib = SIZE_ORDER.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });

  const inStock = variants.length
    ? variants.some((v) => (v.stock ?? 0) > 0 && v.is_active !== false)
    : true;

  // Use compare_at_price as oldPrice if any variant has sale
  const onSaleVariant = variants.find((v) => v.is_on_sale && v.compare_at_price);
  const oldPrice = onSaleVariant
    ? parseFloat(onSaleVariant.compare_at_price)
    : highest && highest > lowest
      ? highest
      : undefined;

  return {
    id: String(p.id),
    apiId: p.id,
    name: p.name || p.name_en || p.name_ar || "—",
    price: lowest,
    oldPrice,
    image: firstImage(variants, p.thumbnail),
    badge: p.is_bestseller ? "الأكثر مبيعاً" : undefined,
    rating: p.average_rating ?? 0,
    reviews: p.review_count ?? 0,
    category: (p.category_name || p.category || "tshirts") as any,
    color: p.fragrance_family_ar || p.fragrance_family_en || "—",
    sizes: sizes.length ? sizes : [],
    inStock,
    variants,
  };
};

/**
 * Find the API variant id that matches the chosen size (volume string).
 * Falls back to the first active variant if no exact match.
 */
export const variantIdForSize = (
  variants: Variant[] | undefined,
  size: string,
): number | undefined => {
  if (!variants?.length) return undefined;
  const target = sizeFromVolume(size);
  const match = variants.find(
    (v) => sizeFromVolume(v.volume) === target && v.is_active !== false,
  );
  return (match ?? variants.find((v) => v.is_active !== false) ?? variants[0])?.id;
};
