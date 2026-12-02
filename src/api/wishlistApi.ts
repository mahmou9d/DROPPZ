"use client";

import { supabase } from "@/lib/supabaseClient";
import { mapProductRow } from "./productsApi";
import { toggleWishlist, Product } from "../type/type";

export const wishlistAPI = {
  getWishlist: async (): Promise<Product[]> => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from("wishlists")
      .select(
        `
        product_id,
        products (
          *,
          product_categories ( categories ( * ) ),
          product_variants ( *, variant_images ( * ) ),
          reviews ( rating )
        )
      `,
      )
      .eq("user_id", user.id);

    if (error || !data) return [];

    return data
      .map((row: { products: unknown }) => row.products)
      .filter(Boolean)
      .map((p) => mapProductRow(p));
  },

  toggleWishlist: async (product_id: number): Promise<toggleWishlist> => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      throw new Error("Please log in to use wishlist");
    }

    const { data: existing } = await supabase
      .from("wishlists")
      .select("id")
      .eq("user_id", user.id)
      .eq("product_id", product_id)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from("wishlists")
        .delete()
        .eq("id", existing.id);
      if (error) throw new Error(error.message);
      return { add: false, message: "Removed from wishlist" };
    }

    const { error } = await supabase
      .from("wishlists")
      .insert({ user_id: user.id, product_id });
    if (error) throw new Error(error.message);
    return { add: true, message: "Added to wishlist" };
  },
};
