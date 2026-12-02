"use client";

import { supabase } from "@/lib/supabaseClient";
import { AddReviewRequest, TReview } from "../type/type";

export const reviewAPI = {
  getReviews: async (productId?: number): Promise<TReview[]> => {
    if (!productId) return [];

    const { data, error } = await supabase
      .from("reviews")
      .select("id, comment, rating, customer_name, created_at")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []) as TReview[];
  },

  addReview: async (payload: AddReviewRequest): Promise<TReview> => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      throw new Error("Please log in to add a review");
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", user.id)
      .single();

    const customerName =
      profile?.full_name ||
      (user.user_metadata?.full_name as string) ||
      profile?.email ||
      user.email ||
      "Customer";

    const { data, error } = await supabase
      .from("reviews")
      .insert({
        product_id: payload.product,
        user_id: user.id,
        customer_name: customerName,
        comment: payload.comment,
        rating: Number(payload.rating),
      })
      .select("id, comment, rating, customer_name, created_at")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to add review");
    }

    return data as TReview;
  },
};
