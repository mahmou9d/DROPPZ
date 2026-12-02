/* eslint-disable @typescript-eslint/no-explicit-any */
import { getCurrentLang, getDeviceId, supabase } from "@/lib/supabaseClient";
import {
  AddToCartRequest,
  CartItem,
  Product,
  UpdateQuantityRequest,
} from "../type/type";

async function getOrCreateCartId(): Promise<number> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: existing } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (existing) return existing.id;

    const { data: created, error } = await supabase
      .from("carts")
      .insert({ user_id: user.id })
      .select("id")
      .single();

    if (error || !created) throw new Error(error?.message || "Failed to create cart");
    return created.id;
  }

  const deviceId = getDeviceId();
  if (!deviceId) {
    throw new Error("Missing device ID");
  }

  const { data: existing } = await supabase
    .from("carts")
    .select("id")
    .eq("device_id", deviceId)
    .maybeSingle();

  if (existing) return existing.id;

  const { data: created, error } = await supabase
    .from("carts")
    .insert({ device_id: deviceId })
    .select("id")
    .single();

  if (error || !created) throw new Error(error?.message || "Failed to create guest cart");
  return created.id;
}

export const cartAPI = {
  getCartItems: async (): Promise<CartItem[]> => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const deviceId = getDeviceId();

    if (!user && !deviceId) return [];

    let cartQuery = supabase.from("carts").select("id");
    if (user) {
      cartQuery = cartQuery.eq("user_id", user.id);
    } else if (deviceId) {
      cartQuery = cartQuery.eq("device_id", deviceId);
    }

    const { data: cart } = await cartQuery.maybeSingle();
    if (!cart) return [];

    const lang = getCurrentLang();
    const { data: items, error } = await supabase
      .from("cart_items")
      .select(
        `
        id,
        quantity,
        variant_id,
        product_variants (
          id,
          product_id,
          price,
          compare_at_price,
          is_on_sale,
          is_active,
          stock,
          volume,
          color,
          variant_images ( id, url, is_thumbnail ),
          products (
            id,
            name_en,
            name_ar,
            product_categories (
              categories ( name_en, name_ar )
            )
          )
        )
      `,
      )
      .eq("cart_id", cart.id)
      .order("created_at", { ascending: true });

    if (error || !items) return [];

    return items.map((row: any) => {
      const v = row.product_variants;
      const p = v?.products;
      const productName = lang === "ar" ? p?.name_ar || p?.name_en : p?.name_en || p?.name_ar;
      const firstCat = p?.product_categories?.[0]?.categories;
      const categoryName = firstCat
        ? lang === "ar"
          ? firstCat.name_ar || firstCat.name_en
          : firstCat.name_en || firstCat.name_ar
        : "";
      const price = parseFloat(String(v?.price ?? 0));
      const subtotal = price * row.quantity;
      const images = (v?.variant_images || []).map((img: any) => ({ url: img.url }));

      return {
        id: row.id,
        product_id: v?.product_id,
        name: productName,
        category_name: categoryName,
        quantity: row.quantity,
        price,
        subtotal,
        variant: {
          id: v?.id,
          product_name: productName,
          category_name: categoryName,
          price: String(v?.price ?? "0"),
          compare_at_price: String(v?.compare_at_price ?? "0"),
          is_on_sale: Boolean(v?.is_on_sale),
          is_active: Boolean(v?.is_active),
          stock: v?.stock ?? 0,
          images,
          volume: v?.volume ?? "",
          color: v?.color ?? undefined,
        },
      } as unknown as CartItem;
    });
  },

  addToCart: async (payload: AddToCartRequest): Promise<Product> => {
    const cartId = await getOrCreateCartId();

    const { data: existing } = await supabase
      .from("cart_items")
      .select("id, quantity")
      .eq("cart_id", cartId)
      .eq("variant_id", payload.variant_id)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from("cart_items")
        .update({ quantity: existing.quantity + payload.quantity })
        .eq("id", existing.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase.from("cart_items").insert({
        cart_id: cartId,
        variant_id: payload.variant_id,
        quantity: payload.quantity,
      });
      if (error) throw new Error(error.message);
    }

    return {} as Product;
  },

  updateQuantity: async (payload: UpdateQuantityRequest): Promise<Product> => {
    const { error } = await supabase
      .from("cart_items")
      .update({ quantity: payload.quantity })
      .eq("id", payload.item_id);

    if (error) throw new Error(error.message);
    return {} as Product;
  },

  removeItem: async (itemId: number): Promise<void> => {
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", itemId);
    if (error) throw new Error(error.message);
  },

  clearCart: async (): Promise<void> => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const deviceId = getDeviceId();

    let cartQuery = supabase.from("carts").select("id");
    if (user) {
      cartQuery = cartQuery.eq("user_id", user.id);
    } else if (deviceId) {
      cartQuery = cartQuery.eq("device_id", deviceId);
    } else {
      return;
    }

    const { data: cart } = await cartQuery.maybeSingle();
    if (!cart) return;

    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("cart_id", cart.id);
    if (error) throw new Error(error.message);
  },

  mergeCart: async (device_id: string): Promise<void> => {
    const { error } = await supabase.rpc("merge_cart", {
      p_device_id: device_id,
    });
    if (error) throw new Error(error.message);
  },
};
