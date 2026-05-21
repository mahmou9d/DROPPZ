/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from "react";
import { Link, useParams, Navigate, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  ShoppingBag,
  Share2,
  Truck,
  ShieldCheck,
  RefreshCw,
  Star,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { toast } from "@/hooks/use-toast";
import { useGetProducts, useGetSingleProduct } from "@/hooks/useProducts";
import { useGetReviews, useAddReview } from "@/hooks/useReviews";
import { useAddToCart } from "@/hooks/useCart";
import { useCats } from "@/lib/CatsContext";

/* ── Skeleton ── */
function Skeleton() {
  return (
    <div className="animate-pulse flex flex-col gap-10 lg:gap-16 md:flex-row pt-12">
      <div className="w-full md:w-1/2 aspect-[3/4] rounded-2xl bg-sand" />
      <div className="w-full md:w-1/2 flex flex-col gap-5 pt-4">
        <div className="h-3 w-1/3 rounded bg-sand" />
        <div className="h-10 w-2/3 rounded bg-sand" />
        <div className="h-6 w-1/4 rounded bg-sand" />
        <div className="h-24 w-full rounded bg-sand" />
        <div className="h-12 w-full rounded-xl bg-sand" />
        <div className="h-12 w-full rounded-xl bg-sand" />
      </div>
    </div>
  );
}

/* ── Gallery ── */
function ProductGallery({
  images = [],
  name,
}: {
  images: { url: string }[];
  name: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  const safeIndex = images.length
    ? Math.min(activeIndex, images.length - 1)
    : 0;
  const currentImage =
    (images[safeIndex] as any)?.url || (images[safeIndex] as any);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-sand shadow-soft">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0"
          >
            {currentImage ? (
              <img
                src={currentImage as string}
                alt={name}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-sand">
                <ShoppingBag className="w-10 h-10 text-muted-foreground/40 mb-3" />
                <span className="text-sm font-medium text-muted-foreground">
                  لا توجد صورة
                </span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`relative overflow-hidden shrink-0 w-[68px] h-[68px] rounded-lg cursor-pointer transition-all duration-200 bg-sand
                ${
                  activeIndex === i
                    ? "ring-2 ring-burnt ring-offset-2 ring-offset-background"
                    : "border border-border hover:border-burnt/50"
                }
              `}
            >
              <img
                src={(src as any).url || String(src)}
                loading="lazy"
                alt={`${name} ${i + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Reviews ── */
function StarRow({
  rating,
  size = 16,
  interactive,
  onRate,
}: {
  rating: number;
  size?: number;
  interactive?: boolean;
  onRate?: (r: number) => void;
}) {
  const [hover, setHover] = useState(0);
  const display = interactive ? hover || rating : rating;

  return (
    <div
      className="flex gap-0.5"
      onMouseLeave={() => interactive && setHover(0)}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          width={size}
          height={size}
          className={`transition-colors ${
            i <= Math.round(display)
              ? "fill-burnt text-burnt"
              : "text-muted-foreground/30"
          } ${interactive ? "cursor-pointer" : ""}`}
          onClick={interactive ? () => onRate?.(i) : undefined}
          onMouseEnter={interactive ? () => setHover(i) : undefined}
        />
      ))}
    </div>
  );
}

function RatingBar({
  count,
  total,
  label,
}: {
  count: number;
  total: number;
  label: string;
}) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className="w-3 text-right font-semibold text-foreground">
        {label}
      </span>
      <Star className="w-3 h-3 fill-burnt text-burnt" />
      <div className="flex-1 h-1.5 bg-sand overflow-hidden rounded-full">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          className="h-full bg-burnt rounded-full"
        />
      </div>
      <span className="w-5 text-right">{count}</span>
    </div>
  );
}

function ReviewCard({ review, index }: { review: any; index: number }) {
  const displayName = review.user_name || review.customer_name || "—";
  const initials = String(displayName)
    .split(" ")
    .map((n: string) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const date = review.created_at
    ? new Date(review.created_at).toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      className="rounded-2xl border border-border bg-card p-5 hover:border-burnt/40 transition-colors"
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 shrink-0 rounded-full bg-ink flex items-center justify-center">
          <span className="text-sm font-bold text-cream">{initials}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-sm font-bold text-foreground truncate">
              {displayName}
            </span>
            {date && (
              <span className="text-xs text-muted-foreground shrink-0">
                {date}
              </span>
            )}
          </div>
          <StarRow rating={review.rating} size={13} />
        </div>
      </div>
      {review.comment && (
        <p className="text-sm text-muted-foreground leading-relaxed">
          {review.comment}
        </p>
      )}
    </motion.div>
  );
}

function AddReviewForm({
  productId,
  onSuccess,
}: {
  productId: number;
  onSuccess?: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { mutate: addReview, isPending } = useAddReview();

  const handleSubmit = () => {
    if (!rating) return;
    addReview(
      { product: productId, rating, comment },
      {
        onSuccess: () => {
          setSubmitted(true);
          setRating(0);
          setComment("");
          onSuccess?.();
        },
        onError: () =>
          toast({ title: "حصل خطأ، حاول تاني", variant: "destructive" }),
      },
    );
  };

  if (submitted)
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl border border-burnt/30 bg-burnt/5 p-5 text-center"
      >
        <div className="text-burnt text-2xl mb-2">✓</div>
        <p className="text-sm text-foreground">شكراً على تقييمك!</p>
      </motion.div>
    );

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="font-display font-bold text-base text-foreground mb-4">
        اكتب تقييم
      </p>

      <div className="mb-4">
        <p className="text-sm text-muted-foreground mb-2">
          تقييمك {!rating && <span className="text-destructive ml-1">*</span>}
        </p>
        <StarRow rating={rating} size={26} interactive onRate={setRating} />
      </div>

      <div className="mb-4">
        <p className="text-sm text-muted-foreground mb-2">
          تعليقك <span className="text-muted-foreground/60">(اختياري)</span>
        </p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          dir="rtl"
          placeholder="شاركنا تجربتك..."
          className="w-full rounded-xl text-sm text-foreground bg-background border border-border px-3.5 py-3 resize-none outline-none transition-colors focus:border-burnt placeholder:text-muted-foreground/60"
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={!rating || isPending}
        className="h-11 rounded-xl px-8 text-sm font-bold transition-all bg-ink text-cream hover:bg-burnt disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed"
      >
        {isPending ? "جاري الإرسال..." : "إرسال التقييم"}
      </button>
    </div>
  );
}

function ReviewsSection({ productId }: { productId: number }) {
  const { data: reviews = [], isLoading, refetch } = useGetReviews(productId);

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum: number, r: any) => sum + r.rating, 0) /
        reviews.length
      : 0;

  const starCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r: any) => Math.round(r.rating) === star).length,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.5 }}
      className="mt-20"
    >
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-burnt block mb-2">
          آراء العملاء
        </span>
        <h2 className="font-display font-black text-2xl md:text-3xl text-ink leading-tight">
          إيه رأي الناس؟
        </h2>
        <div className="mt-3 h-[2px] w-16 bg-burnt" />
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-[320px] shrink-0 flex flex-col gap-5">
          {reviews.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex items-end gap-3 mb-4">
                <span className="font-display text-5xl font-black text-ink leading-none">
                  {avgRating.toFixed(1)}
                </span>
                <div className="pb-1.5">
                  <StarRow rating={avgRating} size={18} />
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {reviews.length} تقييم
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                {starCounts.map(({ star, count }) => (
                  <RatingBar
                    key={star}
                    label={String(star)}
                    count={count}
                    total={reviews.length}
                  />
                ))}
              </div>
            </motion.div>
          )}
          <AddReviewForm productId={productId} onSuccess={() => refetch()} />
        </div>

        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-2xl border border-border h-[100px] bg-sand"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center rounded-2xl py-16 border border-dashed border-border"
            >
              <div className="flex gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-5 h-5 text-muted-foreground/30" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                لسه مفيش تقييمات، كن الأول!
              </p>
            </motion.div>
          ) : (
            <div className="flex flex-col gap-3">
              <AnimatePresence>
                {reviews.map((review: any, i: number) => (
                  <ReviewCard key={review.id} review={review} index={i} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ── Color helper: maps Arabic/English color names to CSS color values ── */
const COLOR_MAP: Record<string, string> = {
  أسود: "#000000",
  اسود: "#000000",
  black: "#000000",
  أبيض: "#ffffff",
  ابيض: "#ffffff",
  white: "#ffffff",
  كريمي: "#f5e9d4",
  cream: "#f5e9d4",
  زيتي: "#6b7340",
  olive: "#6b7340",
  برتقالي: "#d2691e",
  orange: "#d2691e",
  أحمر: "#dc2626",
  احمر: "#dc2626",
  red: "#dc2626",
  أزرق: "#2563eb",
  ازرق: "#2563eb",
  blue: "#2563eb",
  أخضر: "#16a34a",
  اخضر: "#16a34a",
  green: "#16a34a",
  أصفر: "#facc15",
  اصفر: "#facc15",
  yellow: "#facc15",
  رمادي: "#6b7280",
  gray: "#6b7280",
  grey: "#6b7280",
  بني: "#7c4a1e",
  brown: "#7c4a1e",
  وردي: "#ec4899",
  pink: "#ec4899",
  بنفسجي: "#8b5cf6",
  purple: "#8b5cf6",
  ذهبي: "#d4af37",
  gold: "#d4af37",
  فضي: "#c0c0c0",
  silver: "#c0c0c0",
  بيج: "#d4b896",
  beige: "#d4b896",
  كحلي: "#1e3a5f",
  navy: "#1e3a5f",
};
function colorToCss(name: string): string {
  if (!name) return "#cccccc";
  const k = name.trim().toLowerCase();
  if (COLOR_MAP[name.trim()]) return COLOR_MAP[name.trim()];
  if (COLOR_MAP[k]) return COLOR_MAP[k];
  // CSS color name or hex
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(name.trim())) return name.trim();
  return name.trim();
}

/* ── Main Page ── */
const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const productId = Number(id);
  const navigate = useNavigate();

  const { data: product, isLoading, isError } = useGetSingleProduct(productId);
  const { data: allData } = useGetProducts({ all: true });
  const { setCartOpen } = useCats();
  const { mutate: addToCart } = useAddToCart();

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const list = Array.isArray(allData?.products) ? allData!.products : [];
    return list.filter((p) => p.id !== productId).slice(0, 4);
  }, [allData, product, productId]);

  const [qty, setQty] = useState(1);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [addingVariantId, setAddingVariantId] = useState<number | null>(null);
  const [addedVariantId, setAddedVariantId] = useState<number | null>(null);
  const [showSizeChart, setShowSizeChart] = useState(false);
  const variants = (product?.variants ?? []) as any[];

  // Unique colors (preserving order)
  const colorOptions = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const v of variants) {
      const c = (v.color ?? "").trim();
      if (c && !seen.has(c)) {
        seen.add(c);
        out.push(c);
      }
    }
    return out;
  }, [variants]);

  // Sizes available for the currently selected color (or all if no color)
  const sizeOptions = useMemo(() => {
    const seen = new Set<string>();
    const out: { volume: string; stock: number }[] = [];
    for (const v of variants) {
      if (selectedColor && (v.color ?? "").trim() !== selectedColor) continue;
      const s = (v.volume ?? "").trim();
      if (s && !seen.has(s)) {
        seen.add(s);
        out.push({ volume: s, stock: v.stock });
      }
    }
    return out;
  }, [variants, selectedColor]);

  const selectedVariant = useMemo(() => {
    return (
      variants.find(
        (v) =>
          (!selectedColor || (v.color ?? "").trim() === selectedColor) &&
          (!selectedSize || (v.volume ?? "").trim() === selectedSize),
      ) ?? null
    );
  }, [variants, selectedColor, selectedSize]);

  // Initialize selection when product loads
  useEffect(() => {
    if (!variants.length) return;
    const first = variants[0];
    setSelectedColor((c) => c ?? ((first.color ?? "").trim() || null));
    setSelectedSize((s) => s ?? ((first.volume ?? "").trim() || null));
  }, [product]);

  // Reset on product change
  useEffect(() => {
    setSelectedColor(null);
    setSelectedSize(null);
  }, [productId]);

  // If selected size is not available for the new color, switch to first available size
  useEffect(() => {
    if (!selectedColor) return;
    if (selectedSize && sizeOptions.some((s) => s.volume === selectedSize))
      return;
    const firstAvailable =
      sizeOptions.find((s) => s.stock > 0) ?? sizeOptions[0];
    setSelectedSize(firstAvailable?.volume ?? null);
  }, [selectedColor, sizeOptions]);

  const selectedPrice = selectedVariant?.price ?? null;
  const comparePrice =
    selectedVariant?.compare_at_price === selectedVariant?.price
      ? null
      : selectedVariant?.compare_at_price;
  const inStock = selectedVariant ? selectedVariant.stock > 0 : true;
  const variantImages = (selectedVariant?.images ?? []) as { url: string }[];
  const isAddingThisVariant = addingVariantId === selectedVariant?.id;
  const wasAddedThisVariant = addedVariantId === selectedVariant?.id;

  const discountPct =
    comparePrice && selectedPrice
      ? Math.round(
          ((parseFloat(comparePrice) - parseFloat(selectedPrice)) /
            parseFloat(comparePrice)) *
            100,
        )
      : null;

  const handleAdd = () => {
    if (!product || !selectedVariant || isAddingThisVariant) return;
    const vid = selectedVariant.id;
    setAddingVariantId(vid);
    setAddedVariantId(null);
    addToCart(
      { variant_id: vid, quantity: qty },
      {
        onSuccess: () => {
          toast({ title: "تمت الإضافة للسلة!" });
        },
        onError: (err) => {
          console.log(err);
          toast({ title: "حصل خطأ، حاول تاني", variant: "destructive" });
        },
      },
    );
    setCartOpen(true);
    setTimeout(() => {
      setAddingVariantId(null);
      setAddedVariantId(vid);
      setTimeout(() => setAddedVariantId(null), 2500);
    }, 600);
  };

const handleBuyNow = () => {
  if (!product) return;
console.log("selectedColor:", selectedColor);
console.log("selectedSize:", selectedSize);
console.log("variants:", variants);
console.log("selectedVariant:", selectedVariant);
  if (colorOptions.length > 0 && !selectedColor) {
    toast({ title: "من فضلك اختار اللون أولاً", variant: "destructive" });
    return;
  }

  if (sizeOptions.length > 0 && !selectedSize) {
    toast({ title: "من فضلك اختار المقاس أولاً", variant: "destructive" });
    return;
  }

  // if (!selectedVariant) {
  //   toast({ title: "من فضلك اختار المنتج أولاً", variant: "destructive" });
  //   return;
  // }

  addToCart(
    { variant_id: selectedVariant.id, quantity: qty },
    {
      onSuccess: () => {
        navigate("/checkout");
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
      onError: (err) => {
        console.log("error", err);
        toast({ title: "حصل خطأ، حاول تاني", variant: "destructive" });
      },
    },
  );
};
  const handleShare = async () => {
    const url = window.location.href;

    if (navigator.share) {
      // موبايل (Native Share)
      await navigator.share({
        title: product.name,
        text: "شوف المنتج ده",
        url: url,
      });
    } else {
      // Desktop (copy link)
      await navigator.clipboard.writeText(url);
      alert("تم نسخ اللينك");
    }
  };
  if (isLoading)
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <section className="w-full pb-20">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-10">
            <Skeleton />
          </div>
        </section>
        <Footer />
      </div>
    );

  // if (isError || !product) return <Navigate to="/products" replace />;

  if (!product.variants || product.variants.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <section className="w-full min-h-screen flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center px-6 max-w-md"
          >
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-ink flex items-center justify-center">
              <ShoppingBag className="w-7 h-7 text-burnt" />
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-black text-ink mb-4">
              المنتج غير متوفر حالياً
            </h2>
            <div className="h-[2px] w-12 mx-auto bg-burnt mb-4" />
            <p className="text-sm text-muted-foreground mb-8 leading-loose">
              سيتوفر هذا المنتج في أقرب وقت ممكن. نشكرك على اهتمامك.
            </p>
            <Link
              to="/products"
              className="inline-block text-sm font-bold text-ink border-b-2 border-burnt pb-0.5 hover:text-burnt transition-colors"
            >
              تصفح المنتجات
            </Link>
          </motion.div>
        </section>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <Navbar />

      <section className="w-full pb-24">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-10 pt-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm font-semibold text-muted-foreground mb-8">
            <Link
              to="/"
              className="flex items-center gap-1 hover:text-burnt transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              الرئيسية
            </Link>
            <span>/</span>
            <Link to="/products" className="hover:text-burnt transition-colors">
              المنتجات
            </Link>
            <span>/</span>
            <span className="text-ink truncate max-w-[180px]">
              {product.name}
            </span>
          </nav>

          <div className="flex flex-col md:flex-row items-start gap-8 lg:gap-14">
            {/* Gallery */}
            <motion.div
              className="w-full md:w-1/2 lg:w-[52%] flex-shrink-0"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <ProductGallery images={variantImages} name={product.name} />
            </motion.div>

            {/* Info */}
            <motion.div
              className="w-full md:w-1/2 lg:w-[48%] flex flex-col"
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
            >
              {/* Brand label */}
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-burnt mb-3">
                Droppz
              </p>

              <h1 className="font-display font-black text-3xl md:text-4xl lg:text-5xl text-ink leading-tight mb-4">
                {product.name}
              </h1>

              {/* Rating */}
              {product.average_rating ? (
                <div className="flex items-center gap-2 mb-5">
                  <StarRow rating={product.average_rating} size={16} />
                  <span className="text-sm font-bold text-foreground">
                    {product.average_rating.toFixed(1)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({product.review_count} تقييم)
                  </span>
                </div>
              ) : null}

              {/* Description */}
              {product.description && (
                <div className="mb-6">
                  {product.description
                    .split("\n\n")
                    .map((para: string, i: number) => (
                      <p
                        key={i}
                        className="text-sm md:text-base text-muted-foreground mb-3 last:mb-0 leading-loose"
                      >
                        {para}
                      </p>
                    ))}
                </div>
              )}

              {/* Divider */}
              <div className="h-px bg-border mb-6" />

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6 flex-wrap">
                {selectedPrice && (
                  <span className="font-display font-black text-3xl md:text-4xl text-ink">
                    {parseFloat(selectedPrice).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}
                    <span className="text-lg mr-1">ج.م</span>
                  </span>
                )}
                {comparePrice && (
                  <span className="text-lg text-muted-foreground line-through">
                    {parseFloat(comparePrice).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}
                    <span className="text-sm mr-1">ج.م</span>
                  </span>
                )}
                {discountPct && (
                  <span className="text-xs font-black uppercase tracking-wider rounded-full px-3 py-1 bg-burnt text-cream">
                    -{discountPct}%
                  </span>
                )}
              </div>

              {/* Color */}
              {colorOptions.length > 0 && (
                <div className="mb-5">
                  <p className="text-sm font-bold text-foreground mb-3">
                    اللون
                    {selectedColor && (
                      <span className="font-normal text-muted-foreground mr-2">
                        : {selectedColor}
                      </span>
                    )}
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {colorOptions.map((c) => {
                      const isSel = selectedColor === c;
                      const swatch = colorToCss(c);
                      // disabled if no in-stock variants for this color
                      const hasStock = variants.some(
                        (v) => (v.color ?? "").trim() === c && v.stock > 0,
                      );
                      return (
                        <motion.button
                          key={c}
                          whileTap={{ scale: 0.92 }}
                          onClick={() => {
                            setSelectedColor(c);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          title={c}
                          aria-label={c}
                          className={`relative w-10 h-10 rounded-full border-2 transition-all flex items-center justify-center
                            ${
                              isSel
                                ? "border-burnt ring-2 ring-burnt/30 ring-offset-2 ring-offset-background"
                                : "border-border hover:border-burnt"
                            }
                            ${!hasStock ? "opacity-40" : "cursor-pointer"}
                          `}
                        >
                          <span
                            className="w-7 h-7 rounded-full border border-border/60"
                            style={{ background: swatch }}
                          />
                          {!hasStock && (
                            <span className="absolute inset-0 flex items-center justify-center text-foreground text-lg">
                              ╳
                            </span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {sizeOptions.length > 0 && (
                <div className="mb-2">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-bold text-foreground">المقاس</p>
                    <button
                      onClick={() => setShowSizeChart((v) => !v)}
                      className="text-xs text-muted-foreground underline underline-offset-2 hover:text-burnt transition-colors"
                    >
                      {showSizeChart ? "إخفاء الدليل" : "دليل المقاسات"}
                    </button>
                  </div>

                  {showSizeChart && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="mb-4 rounded-2xl bg-sand p-4 overflow-hidden"
                    >
                      <div className="grid grid-cols-5 gap-2 text-center">
                        {[
                          { size: "S", kg: "60–70" },
                          { size: "M", kg: "70–80" },
                          { size: "L", kg: "80–90" },
                          { size: "XL", kg: "90–100" },
                          { size: "2XL", kg: "100–115" },
                        ].map(({ size, kg }) => (
                          <div
                            key={size}
                            className={`rounded-xl border py-3 flex flex-col items-center gap-1.5
              ${
                selectedSize === size
                  ? "border-burnt bg-burnt/5"
                  : "border-border bg-card"
              }`}
                          >
                            <span className="text-sm font-bold text-foreground">
                              {size}
                            </span>
                            <div className="w-5 h-px bg-border" />
                            <span className="text-[11px] text-muted-foreground leading-snug">
                              {kg}
                              <br />
                              كجم
                            </span>
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-muted-foreground/60 text-center mt-3">
                        الأرقام تقريبية وبتتفاوت حسب القطعة
                      </p>
                    </motion.div>
                  )}

                  <p className="text-sm font-bold text-foreground mb-3">
                    المقاس
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sizeOptions.map((s) => {
                      const isSelected = selectedSize === s.volume;
                      const outOfStock = s.stock === 0;
                      return (
                        <motion.button
                          key={s.volume}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            if (!outOfStock) setSelectedSize(s.volume);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          disabled={outOfStock}
                          className={`min-w-[56px] rounded-xl px-4 py-2.5 border-2 font-bold text-sm transition-all
                            ${
                              isSelected
                                ? "border-burnt bg-burnt text-cream"
                                : "border-border bg-card text-foreground hover:border-burnt"
                            }
                            ${outOfStock ? "opacity-40 cursor-not-allowed line-through" : "cursor-pointer"}
                          `}
                        >
                          {s.volume}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedVariant &&
                selectedVariant.stock > 0 &&
                selectedVariant.stock < 10 && (
                  <p className="text-xs font-semibold text-burnt mt-3 mb-4">
                    ⚡ باقي {selectedVariant.stock} فقط — اشتري الآن
                  </p>
                )}

              <div className="h-px bg-border my-6" />

              {/* Quantity */}
              <div className="mb-5">
                <p className="text-sm font-bold text-foreground mb-3">الكمية</p>
                <div className="inline-flex rounded-xl items-center border-2 border-border overflow-hidden">
                  <button
                    className="w-11 h-11 text-xl font-black text-foreground hover:bg-sand transition-colors"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <span className="text-base font-black min-w-[48px] text-center text-ink border-x-2 border-border h-11 flex items-center justify-center">
                    {qty}
                  </span>
                  <button
                    className="w-11 h-11 text-xl font-black text-foreground hover:bg-sand transition-colors"
                    onClick={() => setQty((q) => q + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-col gap-3 mb-6">
                <button
                  onClick={handleAdd}
                  disabled={!inStock || isAddingThisVariant}
                  className={`h-13 py-3.5 rounded-xl font-bold text-sm border-2 transition-all
                    ${
                      wasAddedThisVariant
                        ? "border-burnt bg-burnt/10 text-burnt"
                        : "border-ink bg-background text-ink hover:bg-ink hover:text-cream"
                    }
                    ${
                      !inStock || isAddingThisVariant
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }
                  `}
                >
                  {!inStock
                    ? "نفذت الكمية"
                    : isAddingThisVariant
                      ? "جاري الإضافة..."
                      : wasAddedThisVariant
                        ? "✓ تمت الإضافة"
                        : "أضف للسلة"}
                </button>

                <button
                  onClick={handleBuyNow}
                  disabled={!inStock}
                  className={`h-13 py-3.5 rounded-xl font-bold text-sm transition-all
                    ${
                      inStock
                        ? "bg-burnt text-cream hover:bg-burnt-glow shadow-burnt cursor-pointer"
                        : "bg-muted text-muted-foreground cursor-not-allowed"
                    }
                  `}
                >
                  اشتري الآن
                </button>
              </div>

              {/* Perks */}
              <div className="grid grid-cols-3 gap-3 pt-6 border-t border-border">
                {[
                  { icon: Truck, label: "معجبكش رجعه", sub: "استرجاع" },
                  { icon: RefreshCw, label: "استبدال", sub: "خلال 14 يوم" },
                  { icon: ShieldCheck, label: "دفع آمن", sub: "100%" },
                ].map((p) => (
                  <div key={p.label} className="text-center">
                    <p.icon className="w-5 h-5 text-burnt mx-auto mb-2" />
                    <p className="font-bold text-xs text-ink">{p.label}</p>
                    <p className="text-xs text-muted-foreground">{p.sub}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={handleShare}
                className="mt-10 inline-flex items-center gap-2 text-xl font-semibold text-muted-foreground hover:text-ink transition-colors w-fit"
              >
                <Share2 className="w-4 h-4" />
                شارك المنتج
              </button>
            </motion.div>
          </div>

          {/* Reviews */}
          <ReviewsSection productId={productId} />

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="mt-20"
            >
              <div className="mb-8">
                <span className="text-xs font-bold uppercase tracking-wider text-burnt block mb-2">
                  منتجات مشابهة
                </span>
                <h2 className="font-display font-black text-2xl md:text-3xl text-ink leading-tight">
                  يمكن يعجبك كمان
                </h2>
                <div className="mt-3 h-[2px] w-16 bg-burnt" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ProductDetailPage;
