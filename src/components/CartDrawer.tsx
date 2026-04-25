import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowLeft } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";

const SHIPPING_THRESHOLD = 500;

const CartDrawer = () => {
  const {
    open,
    setOpen,
    items,
    getProduct,
    updateQty,
    removeItem,
    subtotal,
    count,
  } = useCart();

  const remaining = Math.max(0, SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / SHIPPING_THRESHOLD) * 100);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md p-0 flex flex-col bg-cream border-l border-border [&>button]:hidden"
      >
        <SheetHeader className="p-5 border-b border-border flex-row items-center justify-between space-y-0">
          <SheetTitle className="font-display font-black text-xl text-ink flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            سلة التسوق
            <span className="text-sm font-bold text-burnt">({count})</span>
          </SheetTitle>
          <button
            onClick={() => setOpen(false)}
            className="w-9 h-9 rounded-full hover:bg-sand flex items-center justify-center"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </SheetHeader>

        {/* Free-shipping bar */}
        {items.length > 0 && (
          <div className="px-5 py-4 bg-sand/40 border-b border-border">
            {remaining > 0 ? (
              <p className="text-xs font-semibold text-foreground mb-2">
                تبقى{" "}
                <span className="text-burnt font-black">{remaining} ج.م</span>{" "}
                للحصول على شحن مجاني 🚚
              </p>
            ) : (
              <p className="text-xs font-bold text-olive mb-2">
                🎉 مبروك! حصلت على شحن مجاني
              </p>
            )}
            <div className="h-1.5 bg-cream rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-burnt to-burnt-glow transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6 py-16">
              <div className="w-20 h-20 rounded-full bg-sand flex items-center justify-center mb-5">
                <ShoppingBag className="w-9 h-9 text-muted-foreground" />
              </div>
              <h3 className="font-display font-black text-xl text-ink mb-2">
                سلتك فاضية
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                ابدأ التسوق واكتشف أحدث تصاميمنا
              </p>
              <Link
                to="/products"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-2 bg-ink text-cream font-bold px-6 py-3 rounded-xl hover:bg-burnt transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                تصفح المنتجات
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => {
                const p = getProduct(item.productId);
                if (!p) return null;
                return (
                  <li key={item.id} className="p-5 flex gap-4">
                    <Link
                      to={`/products/${p.id}`}
                      onClick={() => setOpen(false)}
                      className="w-20 h-24 rounded-xl overflow-hidden bg-sand shrink-0"
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/products/${p.id}`}
                          onClick={() => setOpen(false)}
                          className="font-bold text-sm text-ink leading-tight hover:text-burnt line-clamp-2"
                        >
                          {p.name}
                        </Link>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-muted-foreground hover:text-burnt shrink-0"
                          aria-label="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {p.color} · مقاس {item.size}
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center bg-sand/60 rounded-lg border border-border">
                          <button
                            onClick={() => updateQty(item.id, item.qty - 1)}
                            className="w-8 h-8 flex items-center justify-center hover:text-burnt"
                            aria-label="تقليل"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-bold text-sm text-ink">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => updateQty(item.id, item.qty + 1)}
                            className="w-8 h-8 flex items-center justify-center hover:text-burnt"
                            aria-label="زيادة"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-display font-black text-base text-ink">
                          {p.price * item.qty}{" "}
                          <span className="text-xs">ج.م</span>
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border p-5 space-y-4 bg-cream">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>المجموع الفرعي</span>
                <span className="font-semibold text-ink">{subtotal} ج.م</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>الشحن</span>
                <span className="font-semibold text-ink">
                  {subtotal >= SHIPPING_THRESHOLD ? "مجاني" : "يُحسب عند الدفع"}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-baseline pt-3 border-t border-border">
              <span className="font-bold text-ink">الإجمالي</span>
              <span className="font-display font-black text-2xl text-ink">
                {subtotal} <span className="text-sm">ج.م</span>
              </span>
            </div>

            <Link
              to="/checkout"
              onClick={() => setOpen(false)}
              className={cn(
                "w-full bg-ink text-cream font-bold py-3.5 rounded-xl flex items-center justify-center gap-2",
                "hover:bg-burnt transition-colors shadow-elegant",
              )}
            >
              إتمام الشراء
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <button
              onClick={() => setOpen(false)}
              className="w-full text-center text-xs font-semibold text-muted-foreground hover:text-ink"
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
