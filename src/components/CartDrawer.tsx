"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  useGetCartItems,
  useRemoveFromCart,
  useUpdateCartQuantity,
} from "@/hooks/useCart";
import { useCats } from "@/lib/CatsContext";

/* ── Icons ── */
const CloseIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const TrashIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6M9 6V4h6v2" />
  </svg>
);
const BagIcon = () => (
  <svg
    width="40"
    height="40"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    stroke="currentColor"
    strokeWidth="1.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
);
const Spinner = ({
  size = 13,
  color = "#888",
}: {
  size?: number;
  color?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    stroke={color}
    strokeWidth="2.5"
    strokeLinecap="round"
    style={{ animation: "cart-spin 0.7s linear infinite", flexShrink: 0 }}
  >
    <style>{`@keyframes cart-spin { to { transform: rotate(360deg) } }`}</style>
    <path d="M12 2a10 10 0 0 1 10 10" opacity=".25" />
    <path d="M12 2a10 10 0 0 1 10 10" />
  </svg>
);

/* ── Qty Button ── */
function QtyButton({
  label,
  onClick,
  disabled,
  loading,
}: {
  label: string;
  onClick: (e: React.MouseEvent) => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        onClick(e);
      }}
      disabled={disabled || loading}
      aria-label={label === "+" ? "زيادة الكمية" : "تقليل الكمية"}
      style={{
        width: 30,
        height: 30,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "none",
        border: "none",
        cursor: disabled || loading ? "not-allowed" : "pointer",
        fontSize: 18,
        color: disabled ? "#ccc" : "#888",
        transition: "color 0.2s",
      }}
      onMouseEnter={(e) => {
        if (!disabled && !loading)
          e.currentTarget.style.color = "rgba(201,168,76,0.8)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = disabled ? "#ccc" : "#888";
      }}
    >
      {loading ? <Spinner size={11} color="#bbb" /> : label}
    </button>
  );
}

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
      : item?.variant?.images?.[0]?.url) || "/placeholder.jpg";
  const currentQty = Number(item.quantity);

  const handleDecrement = useCallback(
    (e: React.MouseEvent) => {
      setUpdatingDirection("dec");
      updateQty(
        { item_id: item.id, quantity: Math.max(1, currentQty - 1) },
        { onSettled: () => setUpdatingDirection(null) },
      );
    },
    [item.id, currentQty, updateQty],
  );

  const handleIncrement = useCallback(
    (e: React.MouseEvent) => {
      setUpdatingDirection("inc");
      updateQty(
        { item_id: item.id, quantity: currentQty + 1 },
        { onSettled: () => setUpdatingDirection(null) },
      );
    },
    [item.id, currentQty, updateQty],
  );

  const handleRowClick = useCallback(() => {
    onClose();
    navigate(`/products/${item.product_id}`);
  }, [onClose, navigate, item.product_id]);

  return (
    <div
      onClick={handleRowClick}
      className={`flex gap-3.5 mb-[22px] pb-[22px] border-b border-[#c9a84c]/10 transition-opacity duration-200 cursor-pointer ${isRemoving ? "opacity-45" : "opacity-100"}`}
    >
      {/* Image */}
      <div className="w-[76px] h-[96px] shrink-0 bg-gradient-to-br from-[#f5f0eb] to-[#ede8e0] border border-[#c9a84c]/15 overflow-hidden">
        <img
          src={String(productImage)}
          alt={String(productName)}
          loading="lazy"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col gap-[3px]">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[16px] font-normal text-[#111] leading-[1.3]">
            {productName}
          </p>
          <span className="text-[18px] font-semibold whitespace-nowrap bg-gradient-to-r from-[#c9a84c] via-[#f0d080] via-[40%] to-[#c9a84c] to-[70%] bg-[length:200%_auto] bg-clip-text text-transparent">
            {itemTotal.toLocaleString()} ج.م
          </span>
        </div>

        {item?.variant?.volume && (
          <span className="text-[15px] uppercase text-[#c9a84c]/70">
            {item.variant.volume}
          </span>
        )}

        <div
          className="flex items-center justify-between mt-2"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Quantity Controls */}
          <div className="inline-flex items-center border border-black/10">
            <QtyButton
              label="−"
              onClick={handleDecrement}
              disabled={currentQty <= 1 || isUpdating}
              loading={isUpdating && updatingDirection === "dec"}
            />
            <span className="text-[13px] min-w-[28px] text-center text-[#333] border-x border-black/[0.08] h-[30px] leading-[30px]">
              {currentQty}
            </span>
            <QtyButton
              label="+"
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
            className={`bg-none border-none p-1 flex transition-colors duration-200 text-[#ccc] ${isRemoving ? "cursor-not-allowed" : "cursor-pointer hover:text-red-700/70"}`}
          >
            {isRemoving ? (
              <Spinner size={15} color="rgba(180,60,60,0.6)" />
            ) : (
              <TrashIcon />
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
        className="w-full sm:max-w-[460px] p-0 flex flex-col bg-[#faf8f4] border-s border-[#c9a84c]/15 [&>button]:hidden"
      >
        {/* Gold top accent */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#c9a84c]/60 to-transparent shrink-0" />

        {/* Header */}
        <SheetHeader className="flex-row items-center justify-between px-6 h-[62px] border-b border-[#c9a84c]/12 shrink-0 space-y-0">
          <SheetTitle className="flex items-baseline gap-[10px]">
            <span className="text-[18px] font-normal text-[#111]">
              سلة التسوق
            </span>
            {totalQuantity > 0 && (
              <span className="text-[18px] text-[#c9a84c]/80">
                {totalQuantity} {totalQuantity === 1 ? "منتج" : "منتجات"}
              </span>
            )}
          </SheetTitle>
          <button
            onClick={onClose}
            aria-label="إغلاق"
            className="bg-none border-none cursor-pointer text-[#aaa] flex p-1.5 transition-colors duration-200 hover:text-[#555]"
          >
            <CloseIcon />
          </button>
        </SheetHeader>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 md:px-6" dir="rtl">
          {isCartLoading ? (
            <div className="flex flex-col gap-5">
              {[1, 2].map((i) => (
                <div key={i} className="flex gap-3.5 animate-pulse">
                  <div className="w-[76px] h-[96px] bg-gradient-to-br from-[#f0ecf8] to-[#e8e3f4] shrink-0" />
                  <div className="flex-1 flex flex-col gap-2.5 pt-1">
                    <div className="h-3.5 w-[60%] bg-[#ede8f4] rounded-sm" />
                    <div className="h-[11px] w-[35%] bg-[#f0ecf8] rounded-sm" />
                    <div className="h-[11px] w-[25%] bg-[#f0ecf8] rounded-sm" />
                  </div>
                </div>
              ))}
            </div>
          ) : (cartItems ?? []).length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3.5">
              <span className="text-[#c9a84c]/30">
                <BagIcon />
              </span>
              <p className="text-[15px] text-[#ccc]">سلتك فاضية</p>
              <button
                onClick={onClose}
                className="text-[20px] uppercase bg-none border border-black/10 px-[22px] py-[9px] cursor-pointer mt-1 transition-all duration-200 hover:border-[#c9a84c] hover:text-[#c9a84c]"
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
            className="shrink-0 p-4 md:px-6 md:pt-[18px] md:pb-7 border-t border-[#c9a84c]/12 bg-[#faf8f4]"
            dir="rtl"
          >
            <div className="flex items-center justify-between mb-[18px]">
              <span className="text-[12px] uppercase text-black">الإجمالي</span>
              <span className="text-[18px] font-semibold text-[#111]">
                {subtotal.toLocaleString()} ج.م
              </span>
            </div>

            <Link
              to="/checkout"
              onClick={onClose}
              className="flex rounded-2xl items-center justify-center w-full h-[52px] no-underline text-[13px] uppercase font-bold bg-gradient-to-br from-[#1a0a3d] to-[#2d1b69] text-[#f0d080]/95 border border-[#c9a84c]/25 shadow-[0_2px_18px_rgba(45,27,105,0.2)] transition-shadow duration-300 hover:shadow-[0_6px_28px_rgba(45,27,105,0.35)] relative overflow-hidden mb-3"
            >
              إتمام الشراء — {subtotal.toLocaleString()} ج.م
            </Link>

            <button
              onClick={onClose}
              className="w-full bg-none border-none cursor-pointer text-[15px] font-semibold uppercase text-black text-center py-1.5 transition-colors duration-200 hover:text-[#c9a84c]/80"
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
