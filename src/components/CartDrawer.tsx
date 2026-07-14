"use client";

import { useMemo, useState, useCallback, forwardRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { X, Trash2, ShoppingBag, Loader2, Minus, Plus } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  useGetCartItems,
  useRemoveFromCart,
  useUpdateCartQuantity,
} from "@/hooks/useCart";
import { useCats } from "@/context/CatsContext";

/* ── Qty Button ── */
const QtyButton = forwardRef<
  HTMLButtonElement,
  {
    icon: React.ReactNode;
    onClick: (e: React.MouseEvent) => void;
    disabled?: boolean;
    loading?: boolean;
    label: string;
  }
>(({ icon, onClick, disabled, loading, label }, ref) => (
  <button
    ref={ref}
    onClick={(e) => {
      e.stopPropagation();
      e.preventDefault();
      onClick(e);
    }}
    disabled={disabled || loading}
    aria-label={label}
    className="w-9 h-9 flex items-center justify-center text-foreground hover:bg-sand transition-colors disabled:text-muted-foreground/40 disabled:cursor-not-allowed"
  >
    {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : icon}
  </button>
));
QtyButton.displayName = "QtyButton";

/* ── Cart Item Row ── */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CartItemRow({ item, onClose }: { item: any; onClose: () => void }) {
  const navigate = useNavigate();
  const { mutate: removeItem, isPending: isRemoving } = useRemoveFromCart();
  const { mutate: updateQty, isPending: isUpdating } = useUpdateCartQuantity();
  const [updatingDirection, setUpdatingDirection] = useState<
    "inc" | "dec" | null
  >(null);

  const itemTotal = parseFloat(String(item.price)) * Number(item.quantity);
  const productName = item?.variant?.product_name ?? item.name;
  const productImage =
    (typeof item?.variant?.images?.[0] === "string"
      ? item.variant.images[0]
      : item?.variant?.images?.[0]?.url) || "/placeholder.svg";
  const currentQty = Number(item.quantity);

  const handleDecrement = useCallback(() => {
    setUpdatingDirection("dec");
    updateQty(
      { item_id: item.id, quantity: Math.max(1, currentQty - 1) },
      { onSettled: () => setUpdatingDirection(null) },
    );
  }, [item.id, currentQty, updateQty]);

  const handleIncrement = useCallback(() => {
    setUpdatingDirection("inc");
    updateQty(
      { item_id: item.id, quantity: currentQty + 1 },
      { onSettled: () => setUpdatingDirection(null) },
    );
  }, [item.id, currentQty, updateQty]);

  const handleRowClick = useCallback(() => {
    onClose();
    navigate(`/products/${item.product_id}`);
  }, [onClose, navigate, item.product_id]);

  return (
    <div
      onClick={handleRowClick}
      className={`flex gap-3.5 mb-5 pb-5 border-b border-border transition-opacity cursor-pointer ${
        isRemoving ? "opacity-45" : "opacity-100"
      }`}
    >
      {/* Image */}
      <div className="w-[76px] h-[96px] shrink-0 rounded-lg bg-sand overflow-hidden">
        <img
          src={String(productImage)}
          alt={String(productName)}
          loading="lazy"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col gap-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-bold text-ink leading-snug line-clamp-2">
            {productName}
          </p>
          <span className="text-sm font-black text-ink whitespace-nowrap">
            {itemTotal.toLocaleString()} ج.م
          </span>
        </div>

        {item?.variant?.volume && (
          <span className="text-xs font-bold uppercase tracking-wider text-burnt">
            {item.variant.volume}
          </span>
        )}

        <div
          className="flex items-center justify-between mt-2"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Quantity Controls */}
          <div className="inline-flex items-center rounded-lg border border-border overflow-hidden">
            <QtyButton
              icon={<Minus className="w-3.5 h-3.5" />}
              label="تقليل الكمية"
              onClick={handleDecrement}
              disabled={currentQty <= 1 || isUpdating}
              loading={isUpdating && updatingDirection === "dec"}
            />
            <span className="text-sm font-bold min-w-[32px] text-center text-foreground border-x border-border h-9 leading-9">
              {currentQty}
            </span>
            <QtyButton
              icon={<Plus className="w-3.5 h-3.5" />}
              label="زيادة الكمية"
              onClick={handleIncrement}
              disabled={isUpdating}
              loading={isUpdating && updatingDirection === "inc"}
            />
          </div>

          {/* Delete */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              removeItem(item.id);
            }}
            disabled={isRemoving}
            aria-label="حذف المنتج"
            className={`p-1.5 rounded-md text-muted-foreground transition-colors ${
              isRemoving
                ? "cursor-not-allowed"
                : "cursor-pointer hover:text-destructive hover:bg-destructive/10"
            }`}
          >
            {isRemoving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Cart Drawer ── */
const CartDrawer = () => {
  const { cartOpen, setCartOpen } = useCats();
  const { data: cartItems, isLoading: isCartLoading } = useGetCartItems();

  const totalQuantity = useMemo(
    () => cartItems?.reduce((sum, item) => sum + Number(item.quantity), 0) ?? 0,
    [cartItems],
  );

  const subtotal = useMemo(
    () =>
      cartItems?.reduce(
        (sum, item) =>
          sum + parseFloat(String(item.price)) * Number(item.quantity),
        0,
      ) ?? 0,
    [cartItems],
  );

  const onClose = () => setCartOpen(false);

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-[440px] p-0 flex flex-col bg-background border-s border-border [&>button]:hidden"
      >
        {/* Header */}
        <SheetHeader className="flex-row items-center justify-between px-6 h-[64px] border-b border-border shrink-0 space-y-0">
          <SheetTitle className="flex items-baseline gap-2 font-display font-black text-lg text-ink">
            <span>سلة التسوق</span>
            {totalQuantity > 0 && (
              <span className="text-sm font-bold text-burnt">
                ({totalQuantity})
              </span>
            )}
          </SheetTitle>
          <SheetDescription className="sr-only">
            عرض المنتجات في سلة التسوق وإتمام الشراء
          </SheetDescription>
          <button
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded-md text-muted-foreground hover:text-ink hover:bg-sand transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </SheetHeader>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 md:px-6" dir="rtl">
          {isCartLoading ? (
            <div className="flex flex-col gap-5">
              {[1, 2].map((i) => (
                <div key={i} className="flex gap-3.5 animate-pulse">
                  <div className="w-[76px] h-[96px] rounded-lg bg-sand shrink-0" />
                  <div className="flex-1 flex flex-col gap-2.5 pt-1">
                    <div className="h-3.5 w-[60%] bg-sand rounded" />
                    <div className="h-3 w-[35%] bg-sand rounded" />
                    <div className="h-3 w-[25%] bg-sand rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (cartItems ?? []).length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <div className="w-16 h-16 rounded-full bg-sand flex items-center justify-center">
                <ShoppingBag className="w-7 h-7 text-muted-foreground" />
              </div>
              <p className="text-sm font-semibold text-muted-foreground">
                سلتك فاضية
              </p>
              <button
                onClick={onClose}
                className="text-sm font-bold rounded-xl border-2 border-ink px-6 py-2.5 text-ink hover:bg-ink hover:text-cream transition-colors"
              >
                متابعة التسوق
              </button>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {cartItems!.map((item) => (
                <CartItemRow key={item.id} item={item} onClose={onClose} />
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Footer */}
        {(cartItems ?? []).length > 0 && (
          <div
            className="shrink-0 p-5 md:px-6 md:py-6 border-t border-border bg-card"
            dir="rtl"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                الإجمالي
              </span>
              <span className="font-display text-2xl font-black text-ink">
                {subtotal.toLocaleString()} ج.م
              </span>
            </div>

            <Link
              to="/checkout"
              onClick={onClose}
              className="flex rounded-xl items-center justify-center w-full h-13 py-3.5 no-underline text-sm font-bold bg-burnt text-cream hover:bg-burnt-glow shadow-burnt transition-all mb-2"
            >
              إتمام الشراء
            </Link>

            <button
              onClick={onClose}
              className="w-full text-xs font-bold uppercase tracking-wider text-muted-foreground text-center py-2 hover:text-ink transition-colors"
            >
              متابعة التسوق
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;
