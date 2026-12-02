/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { getCurrentLang, supabase } from "@/lib/supabaseClient";
import {
  LowStockResponse,
  OrderStatus,
  RecentOrdersData,
  DashboardStats,
  ReviewsResponse,
  SalesOrdersResponse,
  Order,
  TopSellingResponse,
  ReviewsDataRes,
  Banner,
  SiteSettings,
  Notification,
  AnalyticsResponse,
} from "../type/type";

type OrderFilters = {
  page?: number;
  search?: string;
  status?: string;
};

async function uploadBannerFile(file: File, prefix: string): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${prefix}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from("banners").upload(path, file, { upsert: false });
  if (error) throw new Error(error.message);
  const {
    data: { publicUrl },
  } = supabase.storage.from("banners").getPublicUrl(path);
  return publicUrl;
}

function mapBannerRow(b: any): Banner {
  return {
    id: b.id,
    title_en: b.title_en || "",
    title_ar: b.title_ar || "",
    link: b.link || "",
    order: b.order ?? 0,
    is_active: Boolean(b.is_active),
    desktop_image: b.desktop_img_url || "",
    mobile_image: b.mobile_img_url || "",
    desktop_img_url: b.desktop_img_url || "",
    mobile_img_url: b.mobile_img_url || "",
  };
}

function mapOrderRow(o: any): Order {
  return {
    id: o.id,
    message: o.order_notes || "",
    status: o.status,
    full_name: o.full_name,
    country: o.country || "Egypt",
    total_price: String(o.total_price ?? "0"),
    created_at: o.created_at,
    full_address: o.full_address,
    governorate_name_en: o.governorates?.name_en || "",
    governorate_name_ar: o.governorates?.name_ar || "",
    phone_number: o.phone_number,
    shipping_fee: String(o.shipping_fee ?? "0"),
    payment_method: o.payment_method,
    items: (o.order_items || []).map((item: any) => ({
      quantity: item.quantity,
      price: String(item.price),
      subtotal: Number(item.subtotal),
      created_at: item.created_at,
      variant_name: item.variant_name,
      variant_volume: item.variant_volume,
    })),
  };
}

export const dashboardAPI = {
  getRecentOrders: async (params?: OrderFilters): Promise<RecentOrdersData> => {
    const page = params?.page || 1;
    const pageSize = 10;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from("orders")
      .select(
        `
        *,
        governorates ( name_en, name_ar ),
        order_items ( * )
      `,
        { count: "exact" },
      )
      .order("created_at", { ascending: false });

    if (params?.status && params.status !== "all") {
      query = query.eq("status", params.status);
    }

    if (params?.search) {
      const term = params.search.trim();
      query = query.or(
        `full_name.ilike.%${term}%,phone_number.ilike.%${term}%`,
      );
    }

    const { data, count, error } = await query.range(from, to);
    if (error) throw new Error(error.message);

    const total = count || 0;
    return {
      orders: (data || []).map(mapOrderRow),
      count: total,
      next: to + 1 < total ? String(page + 1) : null,
      previous: page > 1 ? String(page - 1) : null,
    };
  },

  getStatusCount: async (): Promise<DashboardStats> => {
    const { data, error } = await supabase.rpc("get_dashboard_stats");
    if (error) throw new Error(error.message);
    return data as DashboardStats;
  },

  getTopSelling: async (): Promise<TopSellingResponse> => {
    const { data, error } = await supabase.rpc("get_top_selling");
    if (error) throw new Error(error.message);
    return data as TopSellingResponse;
  },

  patchOrders: async (payload: {
    id: string;
    status: OrderStatus;
  }): Promise<Order> => {
    const { data, error } = await supabase
      .from("orders")
      .update({ status: payload.status })
      .eq("id", Number(payload.id))
      .select(
        `
        *,
        governorates ( name_en, name_ar ),
        order_items ( * )
      `,
      )
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to update order");
    return mapOrderRow(data);
  },

  getReviewsCount: async (): Promise<ReviewsResponse> => {
    const { data, error } = await supabase
      .from("reviews")
      .select("id, customer_name, rating, comment, created_at, products(name_en, name_ar)")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    const lang = getCurrentLang();
    return (data || []).map((r: any) => ({
      id: r.id,
      customer_name: r.customer_name,
      rating: r.rating,
      comment: r.comment,
      created_at: r.created_at,
      product_name: r.products
        ? lang === "ar"
          ? r.products.name_ar
          : r.products.name_en
        : undefined,
    }));
  },

  getProductLow: async (): Promise<LowStockResponse> => {
    const { data, error } = await supabase
      .from("product_variants")
      .select("id, stock, volume, products(name_en, name_ar)")
      .lte("stock", 5)
      .order("stock", { ascending: true });

    if (error) throw new Error(error.message);
    const lang = getCurrentLang();
    return {
      variants: (data || []).map((v: any) => {
        const pName = v.products
          ? lang === "ar"
            ? v.products.name_ar
            : v.products.name_en
          : "";
        return {
          id: v.id,
          name: `${pName} (${v.volume})`,
          stock: v.stock,
        };
      }),
    };
  },

  getCategories: async (params?: {
    all?: boolean;
  }): Promise<
    {
      id: number;
      name: string;
      name_ar: string;
      name_en: string;
      is_active: boolean;
    }[]
  > => {
    let query = supabase.from("categories").select("*").order("id", { ascending: true });
    if (!params?.all) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    const lang = getCurrentLang();
    return (data || []).map((c: any) => ({
      id: c.id,
      name: lang === "ar" ? c.name_ar || c.name_en : c.name_en || c.name_ar,
      name_ar: c.name_ar,
      name_en: c.name_en,
      is_active: Boolean(c.is_active),
    }));
  },

  createCategory: async (payload: { name_en: string; name_ar: string }) => {
    const { data, error } = await supabase
      .from("categories")
      .insert({ name_en: payload.name_en, name_ar: payload.name_ar, is_active: true })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  },

  patchCategory: async (payload: {
    id: number;
    body: Partial<{
      name_ar: string;
      name_en: string;
      is_active: boolean;
    }>;
  }): Promise<{
    id: number;
    name_ar: string;
    name_en: string;
    is_active: boolean;
  }> => {
    const { data, error } = await supabase
      .from("categories")
      .update(payload.body)
      .eq("id", payload.id)
      .select("*")
      .single();
    if (error || !data) throw new Error(error?.message || "Failed to update category");
    return data;
  },

  deleteCategory: async (id: number, hard?: boolean): Promise<void> => {
    if (hard) {
      const { error } = await supabase.from("categories").delete().eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase
        .from("categories")
        .update({ is_active: false })
        .eq("id", id);
      if (error) throw new Error(error.message);
    }
  },

  getAllReviews: async (page: number = 1): Promise<ReviewsDataRes> => {
    const pageSize = 10;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    const lang = getCurrentLang();

    const { data, count, error } = await supabase
      .from("reviews")
      .select("id, customer_name, rating, comment, created_at, products(name_en, name_ar)", {
        count: "exact",
      })
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw new Error(error.message);
    const total = count || 0;

    return {
      count: total,
      next: to + 1 < total ? String(page + 1) : null,
      previous: page > 1 ? String(page - 1) : null,
      reviews: (data || []).map((r: any) => ({
        id: r.id,
        customer_name: r.customer_name,
        rating: r.rating,
        comment: r.comment,
        created_at: r.created_at,
        product_name: r.products
          ? lang === "ar"
            ? r.products.name_ar
            : r.products.name_en
          : undefined,
      })),
    };
  },

  makeAdmin: async (email: string): Promise<{ message: string }> => {
    const { data, error } = await supabase.functions.invoke("admin-make-admin", {
      body: { email },
    });
    if (error) throw new Error(error.message);
    return (data || { message: "Updated" }) as { message: string };
  },

  getSalesOrders: async (): Promise<SalesOrdersResponse> => {
    const { data, error } = await supabase.rpc("get_sales_orders_chart");
    if (error) throw new Error(error.message);
    return (data || []) as SalesOrdersResponse;
  },

  // ─── Banners ───────────────────────────────────────────────────────────────
  getBannersPublic: async (): Promise<Banner[]> => {
    const { data, error } = await supabase
      .from("banners")
      .select("*")
      .eq("is_active", true)
      .order("order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data || []).map(mapBannerRow);
  },

  getBanners: async (): Promise<Banner[]> => {
    const { data, error } = await supabase
      .from("banners")
      .select("*")
      .order("order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data || []).map(mapBannerRow);
  },

  createBanner: async (payload: FormData): Promise<Banner> => {
    const desktopFile = payload.get("desktop_image");
    const mobileFile = payload.get("mobile_image");

    let desktopUrl = "";
    let mobileUrl = "";

    if (desktopFile instanceof File) {
      desktopUrl = await uploadBannerFile(desktopFile, "desktop");
    }
    if (mobileFile instanceof File) {
      mobileUrl = await uploadBannerFile(mobileFile, "mobile");
    }

    const { data, error } = await supabase
      .from("banners")
      .insert({
        title_en: String(payload.get("title_en") || ""),
        title_ar: String(payload.get("title_ar") || ""),
        link: String(payload.get("link") || ""),
        order: Number(payload.get("order") || 0),
        is_active: payload.get("is_active") !== "false",
        desktop_img_url: desktopUrl,
        mobile_img_url: mobileUrl,
      })
      .select("*")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to create banner");
    return mapBannerRow(data);
  },

  patchBanner: async (payload: {
    id: number;
    body:
      | FormData
      | Partial<{
          title_en: string;
          title_ar: string;
          link: string;
          order: number;
          is_active: boolean;
        }>;
  }): Promise<Banner> => {
    const updateData: Record<string, any> = {};

    if (payload.body instanceof FormData) {
      for (const [key, value] of payload.body.entries()) {
        if (key === "desktop_image" && value instanceof File) {
          updateData.desktop_img_url = await uploadBannerFile(value, "desktop");
        } else if (key === "mobile_image" && value instanceof File) {
          updateData.mobile_img_url = await uploadBannerFile(value, "mobile");
        } else if (key === "order") {
          updateData.order = Number(value);
        } else if (key === "is_active") {
          updateData.is_active = value === "true";
        } else if (typeof value === "string") {
          updateData[key] = value;
        }
      }
    } else {
      Object.assign(updateData, payload.body);
    }

    const { data, error } = await supabase
      .from("banners")
      .update(updateData)
      .eq("id", payload.id)
      .select("*")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to update banner");
    return mapBannerRow(data);
  },

  deleteBanner: async (id: number): Promise<void> => {
    const { error } = await supabase.from("banners").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },

  // ─── Governorates ──────────────────────────────────────────────────────────
  getShippingGovernorates: async () => {
    const { data, error } = await supabase
      .from("governorates")
      .select("*")
      .eq("is_active", true)
      .order("id", { ascending: true });
    if (error) throw new Error(error.message);
    return data || [];
  },

  getDashboardGovernorates: async () => {
    const { data, error } = await supabase
      .from("governorates")
      .select("*")
      .order("id", { ascending: true });
    if (error) throw new Error(error.message);
    return data || [];
  },

  postDashboardGovernorates: async (body: {
    name_en: string;
    name_ar: string;
    shipping_fee: number;
  }) => {
    const { data, error } = await supabase
      .from("governorates")
      .insert({ ...body, is_active: true })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  },

  patchGovernorate: async ({
    id,
    body,
  }: {
    id: number;
    body: {
      name_en: string;
      name_ar: string;
      shipping_fee: number;
      is_active: boolean;
    };
  }) => {
    const { data, error } = await supabase
      .from("governorates")
      .update(body)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  },

  // ─── Settings ──────────────────────────────────────────────────────────────
  getDashboardSettingsPublic: async (): Promise<SiteSettings> => {
    return dashboardAPI.getDashboardSettings();
  },

  getDashboardSettings: async (): Promise<SiteSettings> => {
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) throw new Error(error.message);
    const lang = getCurrentLang();
    return {
      announcement_text:
        lang === "ar"
          ? data?.announcement_text_ar || data?.announcement_text_en || ""
          : data?.announcement_text_en || data?.announcement_text_ar || "",
      announcement_text_en: data?.announcement_text_en || "",
      announcement_text_ar: data?.announcement_text_ar || "",
      announcement_link: data?.announcement_link || "",
      is_announcement_active: Boolean(data?.is_announcement_active),
    };
  },

  patchDashboardSettings: async (
    payload: Partial<SiteSettings>,
  ): Promise<SiteSettings> => {
    const updateBody: Record<string, any> = {};
    if (payload.announcement_text_en !== undefined)
      updateBody.announcement_text_en = payload.announcement_text_en;
    if (payload.announcement_text_ar !== undefined)
      updateBody.announcement_text_ar = payload.announcement_text_ar;
    if (payload.announcement_link !== undefined)
      updateBody.announcement_link = payload.announcement_link;
    if (payload.is_announcement_active !== undefined)
      updateBody.is_announcement_active = payload.is_announcement_active;

    const { error } = await supabase
      .from("site_settings")
      .update(updateBody)
      .eq("id", 1);

    if (error) throw new Error(error.message);
    return dashboardAPI.getDashboardSettings();
  },

  getAnalytics: async (): Promise<AnalyticsResponse> => {
    const { data, error } = await supabase.rpc("get_analytics");
    if (error) throw new Error(error.message);
    return data as AnalyticsResponse;
  },

  // ─── Notifications ─────────────────────────────────────────────────────────
  getNotifications: async (): Promise<Notification[]> => {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return (data || []) as Notification[];
  },

  markNotificationAsRead: async (id: number): Promise<void> => {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id);
    if (error) throw new Error(error.message);
  },

  markAllNotificationsAsRead: async (): Promise<void> => {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("is_read", false);
    if (error) throw new Error(error.message);
  },
};
