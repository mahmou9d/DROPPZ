/* eslint-disable @typescript-eslint/no-explicit-any */
import { getCurrentLang, supabase } from "@/lib/supabaseClient";
import {
  AddImageVariants,
  AddVariants,
  CreateProduct,
  CreateProductResponse,
  Product,
  ProductsData,
  SubVariant,
  updateProduct,
  updateProductResponse,
} from "@/type/type";

export function mapProductRow(row: any): Product {
  const lang = getCurrentLang();
  const variants = (row.product_variants || []).map((v: any) => ({
    id: v.id,
    product_name: lang === "ar" ? row.name_ar || row.name_en : row.name_en || row.name_ar,
    category_name: "",
    price: String(v.price ?? "0"),
    compare_at_price:
      Number(v.compare_at_price) > Number(v.price)
        ? String(v.compare_at_price)
        : "",
    is_on_sale: Boolean(v.is_on_sale),
    is_active: Boolean(v.is_active),
    stock: v.stock ?? 0,
    images: (v.variant_images || []).map((img: any) => ({
      id: img.id,
      url: img.url,
      is_thumbnail: Boolean(img.is_thumbnail),
    })),
    volume: v.volume,
    color: v.color ?? undefined,
  }));

  const categoriesList: string[] = (row.product_categories || [])
    .map((pc: any) => {
      const c = pc.categories;
      if (!c) return null;
      return lang === "ar" ? c.name_ar || c.name_en : c.name_en || c.name_ar;
    })
    .filter(Boolean);

  const prices = variants.map((v: any) => parseFloat(v.price)).filter((n: number) => !isNaN(n));
  const lowestPrice = prices.length ? String(Math.min(...prices)) : "0";
  const highestPrice = prices.length ? String(Math.max(...prices)) : "0";

  let thumbnail: string | null = null;
  for (const v of row.product_variants || []) {
    const thumbImg = (v.variant_images || []).find((i: any) => i.is_thumbnail);
    if (thumbImg?.url) {
      thumbnail = thumbImg.url;
      break;
    }
    if (!thumbnail && v.variant_images?.[0]?.url) {
      thumbnail = v.variant_images[0].url;
    }
  }

  const reviews = row.reviews || [];
  const reviewCount = reviews.length;
  const averageRating =
    reviewCount > 0
      ? reviews.reduce((sum: number, r: any) => sum + Number(r.rating || 0), 0) / reviewCount
      : null;

  const categoryName = categoriesList[0] || "";

  return {
    id: row.id,
    name: lang === "ar" ? row.name_ar || row.name_en : row.name_en || row.name_ar,
    name_en: row.name_en,
    name_ar: row.name_ar,
    category_name: categoryName,
    category: categoryName,
    categories: categoriesList,
    lowest_price: lowestPrice,
    highest_price: highestPrice,
    price: lowestPrice,
    thumbnail,
    is_active: Boolean(row.is_active),
    average_rating: averageRating,
    review_count: reviewCount,
    created_at: row.created_at,
    description:
      lang === "ar"
        ? row.description_ar || row.description_en
        : row.description_en || row.description_ar,
    description_en: row.description_en,
    description_ar: row.description_ar,
    fragrance_family_ar: row.fragrance_family_ar,
    fragrance_family_en: row.fragrance_family_en,
    fregrance_family:
      lang === "ar"
        ? row.fragrance_family_ar || row.fragrance_family_en
        : row.fragrance_family_en || row.fragrance_family_ar,
    variants: variants.map((v: any) => ({ ...v, category_name: categoryName })),
    is_bestseller: Boolean(row.is_bestseller),
  };
}

export const productsAPI = {
  getProducts: async (params?: {
    page?: number;
    all?: boolean;
    search?: string;
    category?: string;
    max_price?: number;
    min_price?: number;
  }): Promise<ProductsData> => {
    let query = supabase
      .from("products")
      .select(
        `
        *,
        product_categories ( categories ( * ) ),
        product_variants ( *, variant_images ( * ) ),
        reviews ( rating )
      `,
      )
      .order("created_at", { ascending: false });

    if (!params?.all) {
      query = query.eq("is_active", true);
    }

    if (params?.search) {
      const term = params.search.trim();
      query = query.or(`name_en.ilike.%${term}%,name_ar.ilike.%${term}%`);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    let mapped = (data || []).map(mapProductRow);

    if (params?.category && params.category !== "all") {
      const targets = params.category
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      mapped = mapped.filter(
        (p) =>
          p.categories.some((c) => targets.includes(c.toLowerCase())) ||
          targets.includes(p.category.toLowerCase()),
      );
    }

    if (params?.min_price !== undefined) {
      mapped = mapped.filter((p) => parseFloat(p.lowest_price) >= params.min_price!);
    }

    if (params?.max_price !== undefined) {
      mapped = mapped.filter((p) => parseFloat(p.lowest_price) <= params.max_price!);
    }

    const totalCount = mapped.length;
    if (!params?.all && params?.page) {
      const pageSize = 12;
      const start = (params.page - 1) * pageSize;
      const paged = mapped.slice(start, start + pageSize);
      return {
        products: paged,
        count: totalCount,
        next: start + pageSize < totalCount ? String(params.page + 1) : null,
        previous: params.page > 1 ? String(params.page - 1) : null,
      };
    }

    return {
      products: mapped,
      count: totalCount,
      next: null,
      previous: null,
    };
  },

  getSingleProducts: async (
    id: number,
    all: boolean = false,
  ): Promise<Product> => {
    if (!id || id <= 0) {
      throw new Error("Invalid product ID");
    }

    let query = supabase
      .from("products")
      .select(
        `
        *,
        product_categories ( categories ( * ) ),
        product_variants ( *, variant_images ( * ) ),
        reviews ( rating )
      `,
      )
      .eq("id", id);

    if (!all) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query.single();
    if (error || !data) throw new Error(error?.message || "Product not found");
    return mapProductRow(data);
  },

  createProduct: async (
    payload: CreateProduct,
  ): Promise<CreateProductResponse> => {
    const { data: created, error } = await supabase
      .from("products")
      .insert({
        name_ar: payload.name_ar,
        name_en: payload.name_en,
        description_ar: payload.description_ar,
        description_en: payload.description_en,
        fragrance_family_ar: payload.fragrance_family_ar,
        fragrance_family_en: payload.fragrance_family_en,
        is_bestseller: payload.is_bestseller ?? false,
      })
      .select("*")
      .single();

    if (error || !created) throw new Error(error?.message || "Failed to create product");

    if (payload.categories?.length) {
      const { data: cats } = await supabase.from("categories").select("id, name_en, name_ar");
      const matchedIds = (cats || [])
        .filter(
          (c) =>
            payload.categories.includes(String(c.id)) ||
            payload.categories.includes(c.name_en) ||
            payload.categories.includes(c.name_ar),
        )
        .map((c) => ({ product_id: created.id, category_id: c.id }));

      if (matchedIds.length) {
        await supabase.from("product_categories").insert(matchedIds);
      }
    }

    return {
      message: "Product created successfully",
      product_id: created.id,
      data: {
        id: String(created.id),
        name: created.name_en,
        category: payload.categories?.[0] || "",
        description: created.description_en || "",
        material_composition: "",
        variants: [],
      },
    };
  },

  addVariantsProduct: async (
    payload: AddVariants[],
    product_id: number,
  ): Promise<AddVariants[]> => {
    const rows = payload.map((v) => ({
      product_id,
      volume: v.volume,
      color: v.color || null,
      price: Number(v.price),
      compare_at_price: Number(v.compare_at_price || 0),
      stock: Number(v.stock || 0),
      is_active: v.is_active ?? true,
      is_on_sale: v.is_on_sale ?? Number(v.compare_at_price || 0) > Number(v.price),
    }));

    const { data, error } = await supabase
      .from("product_variants")
      .insert(rows)
      .select("*");

    if (error) throw new Error(error.message);
    return (data || []).map((v: any) => ({
      ...v,
      price: String(v.price),
      compare_at_price: String(v.compare_at_price),
    }));
  },

  addImageVariantsProduct: async (
    payload: FormData,
    variant_id: number,
  ): Promise<AddImageVariants & { id?: number }> => {
    const file = (payload.get("img") ||
      payload.get("image") ||
      payload.get("file")) as File | null;
    if (!file) throw new Error("No image file provided");

    const isThumbnail = payload.get("is_thumbnail") === "true";
    const ext = file.name.split(".").pop() || "jpg";
    const path = `variants/${variant_id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, file, { upsert: false });

    if (uploadError) throw new Error(uploadError.message);

    const {
      data: { publicUrl },
    } = supabase.storage.from("product-images").getPublicUrl(path);

    if (isThumbnail) {
      await supabase
        .from("variant_images")
        .update({ is_thumbnail: false })
        .eq("variant_id", variant_id);
    }

    const { data: inserted, error: dbError } = await supabase
      .from("variant_images")
      .insert({
        variant_id,
        url: publicUrl,
        storage_path: path,
        is_thumbnail: isThumbnail,
      })
      .select("id")
      .single();

    if (dbError) throw new Error(dbError.message);

    return {
      id: inserted?.id,
      message: "Image uploaded successfully",
      url: publicUrl,
    };
  },

  updateProduct: async (
    id: number,
    payload: updateProduct & Record<string, any>,
  ): Promise<updateProductResponse> => {
    const updateBody: Record<string, any> = {};
    if (payload.name !== undefined) updateBody.name_en = payload.name;
    if (payload.name_en !== undefined) updateBody.name_en = payload.name_en;
    if (payload.name_ar !== undefined) updateBody.name_ar = payload.name_ar;
    if (payload.description !== undefined) updateBody.description_en = payload.description;
    if (payload.description_en !== undefined) updateBody.description_en = payload.description_en;
    if (payload.description_ar !== undefined) updateBody.description_ar = payload.description_ar;
    if (payload.fragrance_family_en !== undefined)
      updateBody.fragrance_family_en = payload.fragrance_family_en;
    if (payload.fragrance_family_ar !== undefined)
      updateBody.fragrance_family_ar = payload.fragrance_family_ar;
    if (payload.is_active !== undefined) updateBody.is_active = payload.is_active;
    if (payload.is_bestseller !== undefined) updateBody.is_bestseller = payload.is_bestseller;

    const { error } = await supabase
      .from("products")
      .update(updateBody)
      .eq("id", id);

    if (error) throw new Error(error.message);

    return {
      message: "Product updated successfully",
      data: payload,
    };
  },

  updateProductVariants: async (
    id: number,
    payload: Partial<SubVariant>,
  ): Promise<SubVariant> => {
    const updateBody: Record<string, any> = { ...payload };
    if (payload.price !== undefined) updateBody.price = Number(payload.price);
    if (payload.compare_at_price !== undefined)
      updateBody.compare_at_price = Number(payload.compare_at_price);
    if (payload.stock !== undefined) updateBody.stock = Number(payload.stock);

    const { data, error } = await supabase
      .from("product_variants")
      .update(updateBody)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to update variant");

    return {
      ...data,
      price: String(data.price),
      compare_at_price: String(data.compare_at_price),
      category_name: "",
      images: [],
    } as SubVariant;
  },

  deleteProduct: async (id: number): Promise<{ message: string }> => {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return { message: "Product deleted successfully" };
  },

  deleteProductVariants: async (id: number): Promise<SubVariant> => {
    const { data, error } = await supabase
      .from("product_variants")
      .delete()
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data as SubVariant;
  },

  setThumbnail: async (image_id: number) => {
    const { data: img, error: findErr } = await supabase
      .from("variant_images")
      .select("variant_id")
      .eq("id", image_id)
      .single();
    if (findErr || !img) throw new Error("Image not found");

    await supabase
      .from("variant_images")
      .update({ is_thumbnail: false })
      .eq("variant_id", img.variant_id);

    const { data, error } = await supabase
      .from("variant_images")
      .update({ is_thumbnail: true })
      .eq("id", image_id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return data;
  },

  updateThumbnail: async (image_id: number) => {
    return productsAPI.setThumbnail(image_id);
  },

  deleteThumbnail: async (image_id: number) => {
    const { data: img } = await supabase
      .from("variant_images")
      .select("storage_path")
      .eq("id", image_id)
      .single();

    if (img?.storage_path) {
      await supabase.storage.from("product-images").remove([img.storage_path]);
    }

    const { error } = await supabase
      .from("variant_images")
      .delete()
      .eq("id", image_id);
    if (error) throw new Error(error.message);
    return { message: "Image deleted" };
  },

  getBestsellers: async (): Promise<Product> => {
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        *,
        product_categories ( categories ( * ) ),
        product_variants ( *, variant_images ( * ) ),
        reviews ( rating )
      `,
      )
      .eq("is_active", true)
      .eq("is_bestseller", true)
      .limit(1)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) return {} as Product;
    return mapProductRow(data);
  },

  getFirstBestsellers: async (): Promise<Product> => {
    return productsAPI.getBestsellers();
  },
};
