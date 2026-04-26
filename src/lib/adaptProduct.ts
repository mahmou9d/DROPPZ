/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Product as ApiProduct, Variant } from "@/type/type";
import type { Product as UiProduct } from "@/lib/products";
import placeholder from "@/assets/product-1.jpg";

const sizeFromVolume = (v?: string): string => {
  if (!v) return "M";
  const map: Record<string, string> = {
    S: "S",
    M: "M",
    L: "L",
    XL: "XL",
    XXL: "XXL",
  };
  const up = v.toUpperCase().trim();
  return map[up] ?? up;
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

  // Collect unique sizes from variants
  const sizes = Array.from(
    new Set(variants.map((v) => sizeFromVolume(v.volume)).filter(Boolean)),
  );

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
    sizes: sizes.length ? sizes : ["M"],
    inStock,
    variants,
  };
};

export const variantIdForSize = (
  variants: Variant[] | undefined,
  size: string,
): number | undefined => {
  if (!variants?.length) return undefined;
  const match = variants.find(
    (v) => sizeFromVolume(v.volume) === size && v.is_active !== false,
  );
  return (match ?? variants[0])?.id;
};
