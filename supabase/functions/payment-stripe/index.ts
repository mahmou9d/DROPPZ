import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-device-id",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    if (!stripeKey) {
      throw new Error("Missing STRIPE_SECRET_KEY");
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Handle Stripe Webhook if stripe-signature header is present
    const signature = req.headers.get("stripe-signature");
    if (signature) {
      const payload = await req.json();
      if (payload.type === "checkout.session.completed") {
        const session = payload.data?.object;
        const orderId = session?.metadata?.order_id;
        if (orderId) {
          await supabase
            .from("orders")
            .update({ status: "paid", stripe_session_id: session.id })
            .eq("id", Number(orderId));
        }
      }
      return new Response(JSON.stringify({ received: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create Stripe Checkout Session
    const { order_id, success_url, cancel_url } = await req.json();
    if (!order_id) {
      return new Response(JSON.stringify({ error: "order_id is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("id, total_price, guest_email, shipping_fee, order_items(*)")
      .eq("id", Number(order_id))
      .single();

    if (orderError || !order) {
      return new Response(JSON.stringify({ error: "Order not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const origin = req.headers.get("origin") || "http://localhost:5173";
    const params = new URLSearchParams();
    params.append("mode", "payment");
    params.append(
      "success_url",
      success_url || `${origin}/payment/success?order_id=${order.id}`,
    );
    params.append(
      "cancel_url",
      cancel_url || `${origin}/payment/cancel?order_id=${order.id}`,
    );
    params.append("metadata[order_id]", String(order.id));
    if (order.guest_email) {
      params.append("customer_email", order.guest_email);
    }

    const items = (order.order_items || []) as Array<{
      variant_name: string;
      variant_volume: string;
      price: number;
      quantity: number;
    }>;

    items.forEach((item, idx) => {
      params.append(
        `line_items[${idx}][price_data][currency]`,
        "egp",
      );
      params.append(
        `line_items[${idx}][price_data][product_data][name]`,
        `${item.variant_name} (${item.variant_volume})`,
      );
      params.append(
        `line_items[${idx}][price_data][unit_amount]`,
        String(Math.round(Number(item.price) * 100)),
      );
      params.append(`line_items[${idx}][quantity]`, String(item.quantity));
    });

    if (Number(order.shipping_fee) > 0) {
      const idx = items.length;
      params.append(`line_items[${idx}][price_data][currency]`, "egp");
      params.append(
        `line_items[${idx}][price_data][product_data][name]`,
        "Shipping Fee",
      );
      params.append(
        `line_items[${idx}][price_data][unit_amount]`,
        String(Math.round(Number(order.shipping_fee) * 100)),
      );
      params.append(`line_items[${idx}][quantity]`, "1");
    }

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const session = await stripeRes.json();
    if (!stripeRes.ok) {
      return new Response(
        JSON.stringify({ error: session?.error?.message || "Stripe error" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    await supabase
      .from("orders")
      .update({ stripe_session_id: session.id })
      .eq("id", order.id);

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});

