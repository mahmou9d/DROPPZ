import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useOrderHistory } from "@/hooks/usePayment";
import { Link } from "react-router-dom";
import {
  MapPin,
  Truck,
  Package,
  ChevronDown,
  ChevronUp,
  ArrowRight,
} from "lucide-react";

const statusConfig: Record<string, { color: string; bg: string; dot: string }> =
  {
    pending: { color: "#92650a", bg: "rgba(251,191,36,0.13)", dot: "#f59e0b" },
    shipped: { color: "#1d4ed8", bg: "rgba(59,130,246,0.12)", dot: "#3b82f6" },
    delivered: { color: "#166534", bg: "rgba(34,197,94,0.12)", dot: "#22c55e" },
    cancelled: { color: "#991b1b", bg: "rgba(239,68,68,0.12)", dot: "#ef4444" },
    paid: { color: "#065f46", bg: "rgba(16,185,129,0.12)", dot: "#10b981" },
  };

const statusLabels: Record<string, string> = {
  pending: "قيد الانتظار",
  shipped: "تم الشحن",
  delivered: "تم التوصيل",
  cancelled: "ملغي",
  paid: "مدفوع",
};

const filterLabels: Record<string, string> = {
  all: "الكل",
  pending: "قيد الانتظار",
  paid: "مدفوع",
  shipped: "تم الشحن",
  delivered: "تم التوصيل",
  cancelled: "ملغي",
};

const filterKeys = [
  "all",
  "pending",
  "paid",
  "shipped",
  "delivered",
  "cancelled",
] as const;

function StatusBadge({ status }: { status: string }) {
  const cfg = statusConfig[status] ?? statusConfig.pending;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
      style={{
        color: cfg.color,
        background: cfg.bg,
        border: `1px solid ${cfg.dot}40`,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ background: cfg.dot }}
      />
      {statusLabels[status] ?? status}
    </span>
  );
}

function OrderCard({
  order,
  index,
}: {
  order: NonNullable<ReturnType<typeof useOrderHistory>["data"]>[number];
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const cfg = statusConfig[order.status] ?? statusConfig.pending;
  const visibleItems = expanded ? order.items : order.items.slice(0, 2);
  const hiddenCount = order.items.length - 2;

  const date = new Date(order.created_at);
  const formattedDate = date.toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const formattedTime = date.toLocaleTimeString("ar-EG", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{
        delay: index * 0.07,
        duration: 0.4,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="rounded-2xl overflow-hidden bg-white"
      style={{
        border: "1.5px solid hsl(var(--border))",
        boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
      }}
    >
      <div className="h-1 w-full" style={{ background: cfg.dot }} />

      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <p className="text-xs text-muted-foreground font-medium mb-0.5">
              رقم الطلب
            </p>
            <p className="font-mono text-sm font-bold text-ink">{order.id}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {formattedDate} · {formattedTime}
            </p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="h-px bg-border mb-4" />

        <div className="space-y-2">
          {visibleItems.map((item, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-sand/40"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Package className="w-3.5 h-3.5 text-burnt flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">
                    {item.variant_name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.variant_volume}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-xs text-muted-foreground">
                  ×{item.quantity}
                </span>
                <span className="text-sm font-bold text-ink">
                  {item.subtotal.toLocaleString("ar-EG")}
                  <span className="text-xs font-normal mr-0.5 text-muted-foreground">
                    ج.م
                  </span>
                </span>
              </div>
            </div>
          ))}
        </div>

        {order.items.length > 2 && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-burnt hover:opacity-75 transition-opacity"
          >
            {expanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" /> عرض أقل
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" /> عرض {hiddenCount} أكثر
              </>
            )}
          </button>
        )}
      </div>

      <div className="px-5 py-3.5 bg-sand/30 border-t border-border flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-burnt flex-shrink-0" />
          <p className="text-xs text-muted-foreground truncate max-w-[180px]">
            {order.full_address}، {order.governorate_name}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1">
          {order.shipping_fee && parseFloat(order.shipping_fee) > 0 && (
            <div className="flex items-center gap-1.5">
              <Truck className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">رسوم الشحن:</span>
              <span className="text-xs font-bold text-burnt">
                {parseFloat(order.shipping_fee).toLocaleString("ar-EG")} ج.م
              </span>
            </div>
          )}
          <div className="flex items-baseline gap-1">
            <span className="text-xs text-muted-foreground">الإجمالي:</span>
            <span className="text-lg font-extrabold text-ink">
              {order.total_price.toLocaleString("ar-EG")}
            </span>
            <span className="text-xs font-semibold text-burnt">ج.م</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default function OrderHistoryPage() {
  const { data: orders = [], isLoading, refetch } = useOrderHistory();
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    refetch();
  }, [refetch]);

  const filtered =
    activeFilter === "all"
      ? orders
      : orders.filter((o) => o.status === activeFilter);

  return (
    <main className="min-h-screen bg-cream" dir="rtl">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-cream/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link to="/" className="font-display font-black text-xl text-ink">
            DROPPZ
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-ink transition-colors"
          >
            الرئيسية
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Page title */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="font-display font-black text-3xl text-ink mb-1">
            سجل الطلبات 📦
          </h1>
          <p className="text-sm text-muted-foreground">
            {orders.length > 0
              ? `لديك ${orders.length} طلبات`
              : "لا توجد طلبات بعد"}
          </p>
        </motion.div>

        {/* Filter Tabs */}
        <div className="flex gap-2 flex-wrap">
          {filterKeys.map((key) => {
            const count =
              key === "all"
                ? orders.length
                : orders.filter((o) => o.status === key).length;
            const active = activeFilter === key;
            return (
              <button
                key={key}
                onClick={() => setActiveFilter(key)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200"
                style={{
                  background: active ? "hsl(var(--ink))" : "transparent",
                  color: active
                    ? "hsl(var(--cream))"
                    : "hsl(var(--muted-foreground))",
                  border: active
                    ? "1.5px solid hsl(var(--ink))"
                    : "1.5px solid hsl(var(--border))",
                }}
              >
                {filterLabels[key]}
                {count > 0 && (
                  <span
                    className="text-[10px] rounded-full px-1.5 py-0.5 font-extrabold"
                    style={{
                      background: active
                        ? "rgba(255,255,255,0.15)"
                        : "hsl(var(--sand))",
                      color: active ? "hsl(var(--cream))" : "hsl(var(--burnt))",
                    }}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 rounded-2xl animate-pulse bg-sand/50"
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <div className="w-16 h-16 mx-auto rounded-2xl bg-sand flex items-center justify-center mb-4 border border-border">
              <Package className="w-7 h-7 text-burnt" />
            </div>
            <p className="text-sm font-semibold text-ink mb-1">لا توجد طلبات</p>
            <p className="text-xs text-muted-foreground">
              {activeFilter === "all"
                ? "لم تقم بأي طلبات بعد"
                : `لا توجد طلبات بحالة "${filterLabels[activeFilter]}"`}
            </p>
          </motion.div>
        )}

        {/* Orders List */}
        {!isLoading && filtered.length > 0 && (
          <div className="space-y-3 pb-10">
            <AnimatePresence mode="popLayout">
              {filtered.map((order, i) => (
                <OrderCard key={order.id} order={order} index={i} />
              ))}
            </AnimatePresence>
          </div>
        )}

        <p className="text-xs text-center text-muted-foreground pb-6">
          © {new Date().getFullYear()} DROPPZ جميع الحقوق محفوظة.
        </p>
      </div>
    </main>
  );
}
