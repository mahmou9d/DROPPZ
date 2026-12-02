"use client";

import { getCurrentLang, getDeviceId, supabase } from "@/lib/supabaseClient";
import {
  CheckoutFormData,
  CheckoutSessionResponse,
  OrderHistoryResponse,
  PayPalCapture,
  PayPalCaptureResponse,
  PayPalOrderResponse,
  PlaceOrderResponse,
} from "@/type/type";

export const paymentAPI = {
  placeOrder: async (
    orderData: CheckoutFormData,
  ): Promise<PlaceOrderResponse> => {
    const { data, error } = await supabase.rpc("place_order", {
      p_full_name: orderData.full_name,
      p_full_address: orderData.full_address,
      p_guest_email: orderData.guest_email || "",
      p_order_notes: orderData.order_notes || "",
      p_phone_number: orderData.phone_number,
      p_country: orderData.country || "Egypt",
      p_payment_method: orderData.payment_method,
      p_governorate_id: Number(orderData.governorate_id),
      p_device_id: getDeviceId(),
    });

    if (error || !data) {
      throw new Error(error?.message || "Failed to place order");
    }

    return data as PlaceOrderResponse;
  },

  createCheckoutSession: async (
    order_id: number,
  ): Promise<CheckoutSessionResponse> => {
    const { data, error } = await supabase.functions.invoke("payment-stripe", {
      body: { order_id },
    });

    if (error || !data?.url) {
      throw new Error(error?.message || "Failed to create Stripe checkout session");
    }

    return { url: data.url };
  },

  createPayPalOrder: async (_order_id: number): Promise<PayPalOrderResponse> => {
    throw new Error("PayPal is disabled; please use Stripe or COD");
  },

  capturePayPalOrder: async (
    _payload: PayPalCapture,
  ): Promise<PayPalCaptureResponse> => {
    throw new Error("PayPal is disabled; please use Stripe or COD");
  },

  paymentPaymob: async (
    _order_id: string,
    _payment_method?: string,
    _wallet_number?: string,
  ): Promise<CheckoutSessionResponse> => {
    throw new Error("Paymob is disabled; please use Stripe or COD");
  },

  orderHistory: async (): Promise<OrderHistoryResponse> => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const deviceId = getDeviceId();
    const lang = getCurrentLang();

    let query = supabase
      .from("orders")
      .select(
        `
        *,
        governorates ( name_en, name_ar ),
        order_items ( * )
      `,
      )
      .order("created_at", { ascending: false });

    if (user) {
      query = query.eq("user_id", user.id);
    } else if (deviceId) {
      query = query.eq("device_id", deviceId);
    } else {
      return [];
    }

    const { data, error } = await query;
    if (error || !data) return [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return data.map((o: any) => ({
      id: String(o.id),
      status: o.status,
      total_price: Number(o.total_price),
      created_at: o.created_at,
      items: (o.order_items || []).map((item: any) => ({
        variant_name: item.variant_name,
        variant_volume: item.variant_volume,
        quantity: item.quantity,
        price: String(item.price),
        subtotal: Number(item.subtotal),
        created_at: item.created_at,
      })),
      full_name: o.full_name,
      full_address: o.full_address,
      phone_number: o.phone_number,
      country: o.country,
      shipping_fee: String(o.shipping_fee),
      governorate_name: o.governorates
        ? lang === "ar"
          ? o.governorates.name_ar
          : o.governorates.name_en
        : "",
    }));
  },
};
