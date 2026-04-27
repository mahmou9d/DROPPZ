/* eslint-disable react-hooks/rules-of-hooks */
import { useMemo, useState } from "react";
import { Link, useParams, Navigate, useNavigate } from "react-router-dom";
import {
  Home,
  Star,
  ShoppingBag,
  Heart,
  Share2,
  Truck,
  ShieldCheck,
  RefreshCw,
  Minus,
  Plus,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useGetProducts, useGetSingleProduct } from "@/hooks/useProducts";
import { adaptProduct } from "@/lib/adaptProduct";

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const productId = Number(id);
  const navigate = useNavigate();

  const { data: apiProduct, isLoading, isError } = useGetSingleProduct(productId);
  const { data: allData } = useGetProducts({ all: true });

  const { addItem, setOpen: setCartOpen } = useCart();

  const product = useMemo(
    () => (apiProduct ? adaptProduct(apiProduct) : null),
    [apiProduct],
  );

  const related = useMemo(() => {
    if (!product || !allData) return [];
    return allData.products
      .filter((p) => p.id !== productId)
      .slice(0, 4)
      .map(adaptProduct);
  }, [allData, product, productId]);

  const gallery = useMemo(() => {
    if (!apiProduct) return [];
    const imgs: string[] = [];
    for (const v of apiProduct.variants || []) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      for (const img of (v.images || []) as any[]) {
        const url = typeof img === "string" ? img : img?.url;
        if (url && !imgs.includes(url)) imgs.push(url);
      }
    }
    if (apiProduct.thumbnail && !imgs.includes(apiProduct.thumbnail))
      imgs.unshift(apiProduct.thumbnail);
    if (imgs.length === 0 && product) imgs.push(product.image);
    return imgs.slice(0, 4);
  }, [apiProduct, product]);

  const [activeImg, setActiveImg] = useState(0);
  const [size, setSize] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [wish, setWish] = useState(false);

  // Sync default size
  useMemo(() => {
    if (product &&  product.variants.length) setSize(product.variants[0].volume);
  }, [product]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-10 h-10 animate-spin text-burnt" />
        </div>
      </div>
    );
  }

  if (isError || !product) return <Navigate to="/products" replace />;

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;
  
  const handleAdd = () => {
    if (!product.inStock) return;
    addItem(product, String(product.variants[0].id), qty);
    setCartOpen(true);
  };

  const handleBuyNow = () => {
    if (!product.inStock) return;
    addItem(product, String(product.variants[0].id), qty);
    navigate("/checkout");
  };

  const nextImg = () => setActiveImg((i) => (i + 1) % Math.max(1, gallery.length));
  const prevImg = () =>
    setActiveImg((i) => (i - 1 + gallery.length) % Math.max(1, gallery.length));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* Breadcrumb */}
        <div className="container pt-6">
          <nav className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Link to="/" className="flex items-center gap-1 hover:text-burnt transition-colors">
              <Home className="w-3.5 h-3.5" />
              الرئيسية
            </Link>
            <span>/</span>
            <Link to="/products" className="hover:text-burnt transition-colors">
              المنتجات
            </Link>
            <span>/</span>
            <span className="text-ink truncate max-w-[180px]">{product.name}</span>
          </nav>
        </div>

        <section className="container py-8 md:py-12">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-14">
            {/* Gallery */}
            <div className="space-y-4">
              <div className="relative group rounded-3xl overflow-hidden bg-sand aspect-square shadow-soft">
                {product.badge && (
                  <span className="absolute top-4 right-4 z-10 bg-ink text-cream text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-full">
                    {product.badge}
                  </span>
                )}
                {discount > 0 && (
                  <span className="absolute top-4 left-4 z-10 bg-burnt text-cream text-xs font-black px-3 py-1.5 rounded-full">
                    -{discount}%
                  </span>
                )}
                <img
                  src={gallery[activeImg] || product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                {gallery.length > 1 && (
                  <>
                    <button
                      onClick={prevImg}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-cream/90 backdrop-blur flex items-center justify-center shadow-soft hover:bg-cream transition-colors opacity-0 group-hover:opacity-100"
                      aria-label="السابق"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <button
                      onClick={nextImg}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-cream/90 backdrop-blur flex items-center justify-center shadow-soft hover:bg-cream transition-colors opacity-0 group-hover:opacity-100"
                      aria-label="التالي"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {gallery.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={cn(
                        "aspect-square rounded-xl overflow-hidden bg-sand border-2 transition-all",
                        activeImg === i ? "border-ink scale-95" : "border-transparent hover:border-border",
                      )}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="lg:py-2">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-burnt text-burnt" />
                  <span className="font-bold text-sm text-ink">{product.rating}</span>
                </div>
                <span className="text-sm text-muted-foreground">({product.reviews} تقييم)</span>
                <span className="text-muted-foreground">·</span>
                <span
                  className={cn(
                    "text-xs font-bold px-2 py-0.5 rounded-full",
                    product.inStock ? "bg-olive/15 text-olive" : "bg-burnt/15 text-burnt",
                  )}
                >
                  {product.inStock ? "متوفر" : "نفذت الكمية"}
                </span>
              </div>

              <h1 className="font-display font-black text-3xl md:text-5xl text-ink leading-tight mb-4">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-3 mb-6">
                <span className="font-display font-black text-3xl md:text-4xl text-ink">
                  {product.price} <span className="text-base font-bold">ج.م</span>
                </span>
                {product.oldPrice && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">
                      {product.oldPrice} ج.م
                    </span>
                    <span className="bg-burnt/10 text-burnt text-xs font-black px-2 py-1 rounded-md">
                      وفّر {product.oldPrice - product.price} ج.م
                    </span>
                  </>
                )}
              </div>

              {apiProduct?.description && (
                <p className="text-muted-foreground leading-relaxed mb-7 whitespace-pre-line">
                  {apiProduct.description}
                </p>
              )}

              {/* Size */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-ink uppercase tracking-widest">المقاس</h4>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.sizes.map((s) => {
                    const active = size === s;
                    return (
                      <button
                        key={s}
                        onClick={() => setSize(s)}
                        className={cn(
                          "min-w-[52px] h-12 px-4 rounded-xl border-2 text-sm font-bold transition-all",
                          active && "bg-ink text-cream border-ink",
                          !active && "bg-transparent text-foreground border-border hover:border-ink",
                        )}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Qty + Add */}
              <div className="flex items-stretch gap-3 mb-4 ">
                <div className="flex py-3.5 items-center bg-sand/60 rounded-xl border border-border">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-12 h-full flex items-center justify-center hover:text-burnt"
                    aria-label="تقليل"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-bold text-ink">{qty}</span>
                  <button
                    onClick={() => setQty((q) => Math.min(10, q + 1))}
                    className="w-12 h-full flex items-center justify-center hover:text-burnt"
                    aria-label="زيادة"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={handleAdd}
                  disabled={!product.inStock}
                  className="flex-1 text-xs md:text-lg bg-ink text-cream font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-burnt transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-elegant"
                >
                  <ShoppingBag className="w-5 h-5" />
                  {product.inStock ? "أضف للسلة" : "نفذت الكمية"}
                </button>

                <button
                  onClick={() => setWish((w) => !w)}
                  className={cn(
                    "w-12 rounded-xl border-2 flex items-center justify-center transition-colors",
                    wish ? "bg-burnt border-burnt text-cream" : "border-border hover:border-ink",
                  )}
                  aria-label="المفضلة"
                >
                  <Heart className={cn("w-5 h-5", wish && "fill-current")} />
                </button>
              </div>

              <button
                onClick={handleBuyNow}
                disabled={!product.inStock}
                className="w-full border-2 border-ink text-ink font-bold py-3.5 rounded-xl hover:bg-ink hover:text-cream transition-colors mb-6 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                اشترِ الآن
              </button>

              {/* Perks */}
              <div className="grid grid-cols-3 gap-3 pt-6 border-t border-border">
                {[
                  { icon: Truck, label: "شحن مجاني", sub: "فوق 500 ج.م" },
                  { icon: RefreshCw, label: "استبدال", sub: "خلال 14 يوم" },
                  { icon: ShieldCheck, label: "دفع آمن", sub: "100%" },
                ].map((p) => (
                  <div key={p.label} className="text-center">
                    <p.icon className="w-5 h-5 text-burnt mx-auto mb-2" />
                    <p className="font-bold text-xs text-ink">{p.label}</p>
                    <p className="text-[10px] text-muted-foreground">{p.sub}</p>
                  </div>
                ))}
              </div>

              <button className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-ink transition-colors">
                <Share2 className="w-4 h-4" />
                شارك المنتج
              </button>
            </div>
          </div>
        </section>

        {/* Related */}
        {related.length > 0 && (
          <section className="container pb-20">
            <div className="flex items-end justify-between mb-8">
              <div>
                <span className="text-xs font-bold tracking-widest text-burnt uppercase">
                  منتجات مشابهة
                </span>
                <h2 className="font-display font-black text-3xl md:text-4xl text-ink mt-2">
                  يمكن يعجبك كمان
                </h2>
              </div>
              <Link
                to="/products"
                className="hidden sm:inline-block text-sm font-bold text-ink hover:text-burnt"
              >
                عرض الكل ←
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-7">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetailPage;
