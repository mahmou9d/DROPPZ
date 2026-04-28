/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from "react";
import { Link, useParams, Navigate, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  ShoppingBag,
  Heart,
  Share2,
  Truck,
  ShieldCheck,
  RefreshCw,
  Minus,
  Plus,
  Loader2,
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
    <div
      className="animate-pulse flex flex-col gap-10 lg:gap-16 md:flex-row"
      style={{ paddingTop: 48 }}
    >
      <div
        className="w-full md:w-1/2"
        style={{
          background: "linear-gradient(135deg,#f5f0ff,#ede8f7)",
          aspectRatio: "3/4",
        }}
      />
      <div className="w-full md:w-1/2 flex flex-col gap-5 pt-4 items-start">
        {(
          [
            ["30%", 12],
            ["65%", 40],
            ["20%", 28],
            ["100%", 52],
            ["100%", 52],
          ] as [string, number][]
        ).map(([w, h], i) => (
          <div
            key={i}
            style={{
              background: "#ede8f7",
              height: h,
              width: w,
              borderRadius: 2,
            }}
          />
        ))}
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

  if (!images.length) return null;
  const safeIndex = Math.min(activeIndex, images.length - 1);
  const currentImage = images[safeIndex]?.url || (images[safeIndex] as any);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative w-3/4 aspect-[3/4] rounded-2xl overflow-hidden bg-gradient-to-br from-[#f8f5f0] to-[#ede8e0] border border-[#c9a84c]/[0.14]">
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
                className="w-full h-full object-cover rounded-2xl"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#f9f7f2]">
                <span className="text-[40px] mb-3 opacity-20 select-none">
                  🖼️
                </span>
                <span className="text-[14px] font-medium text-[#c9a84c] leading-relaxed">
                  لا توجد صورة
                </span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        {["tl", "tr", "bl", "br"].map((pos) => (
          <div
            key={pos}
            className={`absolute w-4 h-4 rounded-sm border-[#c9a84c]/50
              ${pos.startsWith("t") ? "top-3 border-t" : "bottom-3 border-b"}
              ${pos.endsWith("l") ? "left-3 border-l" : "right-3 border-r"}
            `}
          />
        ))}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`relative overflow-hidden shrink-0 w-[68px] h-[68px] cursor-pointer transition-all duration-200 bg-[#f5f0eb]
                hover:border-[#c9a84c]/50
                ${
                  activeIndex === i
                    ? "border-[1.5px] border-[#c9a84c]/80 shadow-[0_0_0_2px_rgba(201,168,76,0.15)]"
                    : "border border-black/10"
                }
              `}
            >
              <img
                src={src.url || String(src)}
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

/* ══════════════════════════════════════════
   ── Reviews Section Components ──
══════════════════════════════════════════ */

const StarIcon = ({
  filled,
  half,
  size = 16,
  onClick,
  onHover,
}: {
  filled: boolean;
  half?: boolean;
  size?: number;
  onClick?: () => void;
  onHover?: () => void;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? "url(#goldGrad)" : half ? "url(#halfGrad)" : "none"}
    stroke={filled || half ? "none" : "#d1c49a"}
    strokeWidth="1.5"
    onClick={onClick}
    onMouseEnter={onHover}
    style={{ cursor: onClick ? "pointer" : "default", flexShrink: 0 }}
  >
    <defs>
      <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#c9a84c" />
        <stop offset="100%" stopColor="#f0d080" />
      </linearGradient>
      <linearGradient id="halfGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="50%" stopColor="#c9a84c" />
        <stop offset="50%" stopColor="transparent" />
      </linearGradient>
    </defs>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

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
        <StarIcon
          key={i}
          filled={i <= Math.floor(display)}
          half={!interactive && i === Math.ceil(display) && display % 1 >= 0.4}
          size={size}
          onClick={interactive ? () => onRate?.(i) : undefined}
          onHover={interactive ? () => setHover(i) : undefined}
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
    <div className="flex items-center gap-2 text-[12px] text-gray-400">
      <span className="w-3 text-right font-medium text-[#111]">{label}</span>
      <StarIcon filled size={11} />
      <div className="flex-1 h-1.5 bg-gray-100 overflow-hidden rounded-full">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          className="h-full bg-gradient-to-r from-[#c9a84c] to-[#f0d080] rounded-full"
        />
      </div>
      <span className="w-5 text-right">{count}</span>
    </div>
  );
}

function ReviewCard({
  review,
  index,
}: {
  review: {
    id: number;
    user_name?: string;
    customer_name?: string;
    rating: number;
    comment: string;
    created_at?: string;
  };
  index: number;
}) {
  const displayName = review.user_name || review.customer_name;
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
      className="border border-black/[0.07] bg-white p-5 hover:border-[#c9a84c]/30 transition-colors duration-300"
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 shrink-0 bg-gradient-to-br from-[#1a0a3d] to-[#2d1b69] flex items-center justify-center">
          <span className="text-[16px] font-semibold text-[#f0d080]">
            {initials}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[16px] font-medium text-[#111] truncate">
              {displayName}
            </span>
            {date && (
              <span className="text-[15px] text-gray-800 shrink-0">{date}</span>
            )}
          </div>
          <StarRow rating={review.rating} size={13} />
        </div>
      </div>
      {review.comment && (
        <p className="text-[16px] text-gray-500 leading-[1.9]">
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
        className="border border-[#c9a84c]/30 bg-[#c9a84c]/5 p-5 text-center"
      >
        <div className="text-[#c9a84c] text-2xl mb-2">✓</div>
        <p className="text-[16px] text-gray-500">شكراً على تقييمك!</p>
      </motion.div>
    );

  return (
    <div className="border rounded-2xl border-black/[0.07] bg-[#faf9f7] p-5">
      <p className="text-[16px] text-[#111] mb-4">اكتب تقييم</p>

      <div className="mb-4">
        <p className="text-[16px] text-gray-700 mb-2">
          تقييمك {!rating && <span className="text-red-300 ml-1">*</span>}
        </p>
        <StarRow rating={rating} size={24} interactive onRate={setRating} />
      </div>

      <div className="mb-4">
        <p className="text-[16px] text-gray-700 mb-2">
          تعليقك <span className="text-gray-500">(اختياري)</span>
        </p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          dir="rtl"
          placeholder="شاركنا تجربتك..."
          className="w-full rounded-xl text-[16px] text-[#333] bg-white border border-black/10 px-3.5 py-3 resize-none outline-none transition-colors duration-200 focus:border-[#c9a84c]/60 placeholder:text-gray-300 leading-[1.9]"
        />
      </div>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={handleSubmit}
        className={`h-[44px] rounded-xl px-8 text-[16px] font-semibold border transition-all duration-300 relative overflow-hidden group
          ${
            rating && !isPending
              ? "bg-gradient-to-br from-[#1a0a3d] to-[#2d1b69] text-[#f0d080]/95 border-[#c9a84c]/25 cursor-pointer hover:shadow-[0_4px_20px_rgba(45,27,105,0.25)]"
              : "bg-gray-200 text-gray-500 border-gray-300"
          }
        `}
      >
        <span className="relative z-10">
          {isPending ? "جاري الإرسال..." : "إرسال التقييم"}
        </span>
      </motion.button>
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
      transition={{ delay: 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="mt-20"
    >
      <div className="mb-8">
        <span className="text-[18px] text-[#c9a84c]/80 block mb-2">
          آراء العملاء
        </span>
        <h2 className="text-[clamp(22px,3vw,32px)] font-normal text-[#111] leading-[1.4]">
          إيه رأي الناس؟
        </h2>
        <div className="mt-2.5 h-[2px] w-16 bg-gradient-to-r from-[#c9a84c]/60 to-transparent" />
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Left: Summary + Form */}
        <div className="w-full lg:w-[320px] shrink-0 flex flex-col gap-5">
          {reviews.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="border rounded-xl border-black/[0.07] bg-[#faf9f7] p-5"
            >
              <div className="flex items-end gap-3 mb-4">
                <span className="text-[52px] font-light text-[#111] leading-none">
                  {avgRating.toFixed(1)}
                </span>
                <div className="pb-1.5">
                  <StarRow rating={avgRating} size={18} />
                  <p className="text-[16px] text-gray-400 mt-1.5">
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

        {/* Right: Reviews List */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="animate-pulse border border-black/[0.05] p-5 h-[100px] bg-[#faf9f7]"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center rounded-2xl py-16 border border-dashed border-black/50"
            >
              <div className="flex gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <StarIcon key={i} filled={false} size={20} />
                ))}
              </div>
              <p className="text-[17px] text-gray-600">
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

/* ══════════════════════════════════════════
   ── Main Page ──
══════════════════════════════════════════ */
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
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [addingVariantId, setAddingVariantId] = useState<number | null>(null);
  const [addedVariantId, setAddedVariantId] = useState<number | null>(null);

  useEffect(() => {
    if (product?.variants?.length && !selectedVariant) {
      setSelectedVariant(product.variants[0]);
    }
  }, [product]);

  // Reset selected variant when product changes
  useEffect(() => {
    setSelectedVariant(null);
  }, [productId]);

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
    addToCart({ variant_id: vid, quantity: qty });
    setCartOpen(true);
    setTimeout(() => {
      setAddingVariantId(null);
      setAddedVariantId(vid);
      setTimeout(() => setAddedVariantId(null), 2500);
    }, 600);
  };

  const handleBuyNow = () => {
    if (!product || !selectedVariant) return;
    addToCart({ variant_id: selectedVariant.id, quantity: qty });
    navigate("/checkout");
  };

  if (isLoading)
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <section className="w-full bg-white pb-20">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-10">
            <Skeleton />
          </div>
        </section>
        <Footer />
      </div>
    );

  if (isError || !product) return <Navigate to="/products" replace />;

  if (!product.variants || product.variants.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <section className="w-full bg-white min-h-screen flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center px-6 max-w-md"
          >
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#1a0a3d] to-[#2d1b69] flex items-center justify-center border border-[#c9a84c]/25">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#c9a84c"
                strokeWidth="1.5"
              >
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                <circle cx="12" cy="9" r="2.5" />
              </svg>
            </div>
            <h2 className="text-[clamp(20px,3vw,28px)] font-normal text-[#111] mb-4 leading-[1.6]">
              المنتج غير متوفر حالياً
            </h2>
            <div className="h-[1px] w-12 mx-auto bg-gradient-to-r from-transparent via-[#c9a84c]/50 to-transparent mb-4" />
            <p className="text-[15px] text-gray-400 mb-8 leading-[2]">
              سيتوفر هذا المنتج في أقرب وقت ممكن.{"\n"}نشكرك على اهتمامك.
            </p>
            <Link
              to="/products"
              className="inline-block text-[20px] text-[#888] border-b border-black/10 pb-0.5 transition-colors hover:text-[#111] hover:border-black/30"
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

      <section className="w-full bg-white pb-24">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-10 pt-12">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs font-semibold text-muted-foreground mb-8">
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
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProductGallery images={variantImages} name={product.name} />
            </motion.div>

            {/* Info */}
            <motion.div
              className="w-full md:w-1/2 lg:w-[48%] flex flex-col pt-1.5"
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.08,
              }}
            >
              {/* Brand label */}
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.4 }}
                className="text-[22px] font-extrabold text-[#c9a84c]/80"
              >
                Droppz
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.22, duration: 0.45 }}
                className="text-[clamp(28px,3.5vw,46px)] font-black text-ink leading-[1.4] mb-4"
              >
                {product.name}
              </motion.h1>

              {/* Description */}
              {product.description && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.48, duration: 0.4 }}
                  className="mb-[22px]"
                >
                  {product.description
                    .split("\n\n")
                    .map((para: string, i: number) => (
                      <p
                        key={i}
                        className="text-[17px] text-gray-500 mb-3.5 last:mb-0 leading-[2]"
                      >
                        {para}
                      </p>
                    ))}
                </motion.div>
              )}

              {/* Divider */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.28, duration: 0.55, ease: "easeOut" }}
                className="h-[1px] mb-[22px] bg-gradient-to-r from-[#c9a84c]/50 to-transparent origin-right"
              />

              {/* Price */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="flex items-baseline gap-3 mb-[26px]"
              >
                {selectedPrice && (
                  <span className="text-[26px] font-semibold bg-gradient-to-r from-[#c9a84c] via-[#f0d080] to-[#e8c860] bg-clip-text text-transparent">
                    ج.م{" "}
                    {parseFloat(selectedPrice).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                )}
                {comparePrice && (
                  <span className="text-[20px] text-gray-300 line-through">
                    ج.م{" "}
                    {parseFloat(comparePrice).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                )}
                {discountPct && (
                  <span className="text-[16px] font-bold rounded-2xl px-2 py-[3px] bg-gradient-to-br from-[#1a0a3d] to-[#2a1060] text-[#f0d080] border border-[#c9a84c]/30">
                    -{discountPct}%
                  </span>
                )}
              </motion.div>

              {/* Variants */}
              <div className="flex flex-wrap gap-2 mb-2">
                {product?.variants?.map((v: any) => {
                  const isSelected = selectedVariant?.id === v.id;
                  const outOfStock = v.stock === 0;
                  const lowStock = v.stock > 0 && v.stock < 10;
                  return (
                    <motion.button
                      key={v.id}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => !outOfStock && setSelectedVariant(v)}
                      disabled={outOfStock}
                      className={`flex flex-col items-center justify-center w-fit rounded-2xl px-[18px] py-3 border transition-all duration-200
                        ${
                          isSelected
                            ? "border-[#c9a84c]/80 bg-[#c9a84c]/10 text-[#c9a84c]/90 shadow-[inset_0_0_0_1px_rgba(201,168,76,0.3)]"
                            : lowStock
                              ? "border-[#c9a84c]/40 bg-white text-[#444]"
                              : "border-black/10 bg-white text-[#444]"
                        }
                        ${outOfStock ? "text-gray-300 cursor-not-allowed line-through" : "hover:border-[#c9a84c]/50 cursor-pointer"}
                      `}
                    >
                      <span className="text-[15px] leading-none">
                        {v.volume}
                      </span>
                    </motion.button>
                  );
                })}
              </div>

              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[13px] text-[#b8860b] mt-2 mb-4"
              >
                ⚡ اشتري الآن قبل نفاد الكمية
                {selectedVariant &&
                  selectedVariant.stock > 0 &&
                  selectedVariant.stock < 10 && (
                    <span className="mr-1">
                      · باقي {selectedVariant.stock} فقط
                    </span>
                  )}
              </motion.p>

              <div className="h-[1px] bg-gradient-to-r from-[#c9a84c]/10 to-transparent mb-6" />

              {/* Quantity */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.36, duration: 0.4 }}
                className="mb-5"
              >
                <p className="text-[16px] text-[#000] mb-3">الكمية</p>
                <div className="inline-flex rounded-2xl items-center border border-black/10">
                  <button
                    className="w-11 h-11 rounded-r-2xl text-[20px] font-extrabold text-gray-500 hover:bg-[#c9a84c]/5 hover:text-[#2d1b69] transition-colors"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <span className="text-[16px] font-extrabold min-w-[36px] text-center text-[#111] border-x border-black/10 h-11 flex items-center justify-center">
                    {qty}
                  </span>
                  <button
                    className="w-11 h-11 rounded-l-2xl text-[20px] font-extrabold text-gray-500 hover:bg-[#c9a84c]/5 hover:text-[#2d1b69] transition-colors"
                    onClick={() => setQty((q) => q + 1)}
                  >
                    +
                  </button>
                </div>
              </motion.div>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.45 }}
                className="flex flex-col gap-3 mb-[22px]"
              >
                <motion.button
                  whileTap={{ scale: 0.988 }}
                  onClick={handleAdd}
                  disabled={!inStock || isAddingThisVariant}
                  className={`h-[52px] text-[18px] rounded-2xl font-medium border transition-all duration-300
                    ${
                      wasAddedThisVariant
                        ? "border-[#c9a84c]/50 bg-[#c9a84c]/5 text-[#c9a84c]/90"
                        : "border-black/20 bg-white text-[#222]"
                    }
                    ${
                      !inStock || isAddingThisVariant
                        ? "text-gray-300 cursor-not-allowed border-gray-100"
                        : "hover:border-[#c9a84c]/55 hover:text-[#c9a84c]/90 cursor-pointer"
                    }
                  `}
                >
                  {!inStock
                    ? "نفذت الكمية"
                    : isAddingThisVariant
                      ? "جاري الإضافة..."
                      : wasAddedThisVariant
                        ? `✓ تمت الإضافة`
                        : "أضف للسلة"}
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.988 }}
                  onClick={handleBuyNow}
                  disabled={!inStock}
                  className={`h-[52px] text-[18px] rounded-2xl font-semibold border border-[#c9a84c]/25 shadow-lg transition-all duration-300 relative overflow-hidden group
                    ${
                      inStock
                        ? "bg-gradient-to-br from-[#1a0a3d] to-[#2d1b69] text-[#f0d080]/95 shadow-[#2d1b69]/20 hover:shadow-[#2d1b69]/35 cursor-pointer"
                        : "bg-gray-300 text-white cursor-not-allowed"
                    }
                  `}
                >
                  <span className="relative z-10">اشترِ الآن</span>
                  <div className="absolute inset-0 bg-gradient-to-br from-[#c9a84c]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </motion.button>
              </motion.div>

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
            </motion.div>
          </div>

          {/* Reviews */}
          <ReviewsSection productId={productId} />

          {/* Related Products */}
          {(relatedProducts ?? []).length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.3,
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-24"
            >
              <div className="mb-9">
                <span className="text-[16px] text-[#c9a84c]/80 block mb-2">
                  منتجات مشابهة
                </span>
                <h2 className="text-[clamp(22px,3vw,32px)] font-black text-ink leading-[1.4]">
                  يمكن يعجبك كمان
                </h2>
                <div className="mt-2.5 h-[2px] w-16 bg-gradient-to-r from-[#c9a84c]/60 to-transparent" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                {relatedProducts?.map((p) => (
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
