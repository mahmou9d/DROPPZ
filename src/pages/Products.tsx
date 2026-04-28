import { useMemo, useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { X, SlidersHorizontal, ChevronDown, Home, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { type ProductCategory } from "@/lib/products";
import { useGetProducts } from "@/hooks/useProducts";
import { useGetCategory } from "@/hooks/useDashboard";
import { motion, AnimatePresence } from "framer-motion";
import { Product, SortTranslations } from "@/type/type";



export const ArrowDown = ({ open }: { open: boolean }) => (
  <motion.svg
    width="11"
    height="11"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    animate={{ rotate: open ? 180 : 0 }}
    transition={{ duration: 0.2 }}
  >
    <path d="M6 9l6 6 6-6" />
  </motion.svg>
);
// ── Dropdown Component (من CollectionPage) ──────────────────────
function Dropdown({
  trigger,
  children,
  open,
  setOpen,
  isArabic = true,
}: {
  trigger: React.ReactNode;
  children: React.ReactNode;
  open: boolean;
  setOpen: (v: boolean) => void;
  isArabic?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 275 });

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [setOpen]);

  useEffect(() => {
    if (!open) return;
    const updateCoords = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const dropdownWidth = 275;
      const screenWidth = window.innerWidth;
      const padding = 8;
      let left = isArabic ? rect.right - dropdownWidth : rect.left;
      if (left + dropdownWidth > screenWidth - padding)
        left = screenWidth - dropdownWidth - padding;
      if (left < padding) left = padding;
      setCoords({
        top: rect.bottom + 8,
        left,
        width: Math.min(dropdownWidth, screenWidth - padding * 2),
      });
    };
    updateCoords();
    window.addEventListener("scroll", updateCoords, true);
    window.addEventListener("resize", updateCoords);
    return () => {
      window.removeEventListener("scroll", updateCoords, true);
      window.removeEventListener("resize", updateCoords);
    };
  }, [open, isArabic]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 transition-all duration-300 text-[15px] font-medium bg-none border-none cursor-pointer py-2 px-1 ${open ? "text-burnt" : "text-foreground hover:text-burnt"}`}
      >
        {trigger}
        <div
          className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        >
          <ArrowDown open={open} />
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              width: coords.width,
            }}
            className="z-[9999] bg-cream rounded-2xl shadow-elegant border border-border overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Chip ────────────────────────────────────────────────────────
const Chip = ({
  children,
  onRemove,
}: {
  children: React.ReactNode;
  onRemove: () => void;
}) => (
  <span className="inline-flex items-center gap-1.5 bg-sand text-ink text-xs font-semibold px-3 py-1.5 rounded-full">
    {children}
    <button onClick={onRemove} className="hover:text-burnt" aria-label="إزالة">
      <X className="w-3 h-3" />
    </button>
  </span>
);

// ── Main Page ────────────────────────────────────────────────────
const ProductsPage = () => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);

  const [priceOpen, setPriceOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [availOpen, setAvailOpen] = useState(false);

  // جلب الكاتيجوريز من API زي CollectionPage
  const { data: categoriesData } = useGetCategory();

  const {
    data: apiData,
    isLoading,
    isError,
  } = useGetProducts({
    page,
    category:
      selectedCategories.length > 0 ? selectedCategories.join(",") : undefined,
    min_price: minPrice ? Number(minPrice) : undefined,
    max_price: maxPrice ? Number(maxPrice) : undefined,
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any

  const nextPage = apiData?.next ?? null;
  const prevPage = apiData?.previous ?? null;

  useEffect(() => {
    const products = apiData?.products ?? [];
  }, [apiData, page]);

  // reset page عند تغيير الفلاتر
  useEffect(() => {
    setPage(1);
  }, [selectedCategories, minPrice, maxPrice, onlyInStock]);

  const toggleCategory = (name: string) =>
    setSelectedCategories((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
    );
 function applySort(products: Product[], sort: string): Product[] {
  const p = [...products];
  switch (sort) {
    case "az":
      return p.sort((a, b) => a.name.localeCompare(b.name));
    case "za":
      return p.sort((a, b) => b.name.localeCompare(a.name));
    case "price-asc":
      return p.sort((a, b) => Number(a.price) - Number(b.price));
    case "price-desc":
      return p.sort((a, b) => Number(b.price) - Number(a.price));
    default:
      return p;
  }
}

  const sorted = useMemo(() => {
    const list = Array.isArray(apiData?.products) ? apiData!.products : [];
    return applySort(list, sort);
  }, [apiData?.products, sort]);

  const activeFilters =
    selectedCategories.length +
    (minPrice || maxPrice ? 1 : 0) +
    (onlyInStock ? 1 : 0);

  const resetFilters = () => {
    setSelectedCategories([]);
    setMinPrice("");
    setMaxPrice("");
    setOnlyInStock(false);
  };
function getSortOptions(t?: SortTranslations) {
  return [
    { value: "featured", label: "فلتره" },
    { value: "best", label: "اكثر مبيعا" },
    { value: "az", label: "أ-ي" },
    { value: "za", label: "ي-أ" },
    { value: "price-asc", label: "السعر من الأقل للأكثر" },
    { value: "price-desc", label: "السعر من الأعلى للأسفل" },
    { value: "date-old", label:  "الأقدم" },
    { value: "date-new", label:"الأحدث" },
  ];
}
  const sortOptions = getSortOptions();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* Page Header */}
        <section className="bg-gradient-hero bg-grain border-b border-border/50">
          <div className="container py-12 md:py-16">
            <nav className="flex items-center gap-2 text-xs font-semibold text-muted-foreground mb-5">
              <Link
                to="/"
                className="flex items-center gap-1 hover:text-burnt transition-colors"
              >
                <Home className="w-3.5 h-3.5" />
                الرئيسية
              </Link>
              <span>/</span>
              <span className="text-ink">المنتجات</span>
            </nav>
            <div>
              <span className="inline-block bg-ink text-cream text-[10px] font-bold uppercase px-3 py-1.5 rounded-full mb-3">
                {sorted.length} منتج
              </span>
              <h1 className="font-display font-black text-4xl md:text-6xl text-ink leading-tight">
                كل <span className="text-burnt">المنتجات</span>
              </h1>
              <p className="text-muted-foreground mt-3 max-w-lg">
                استكشف مجموعتنا الكاملة من التيشرتات والهوديز بخامات ثقيلة
                وتصاميم حصرية.
              </p>
            </div>
          </div>
        </section>

        {/* Filter / Sort Bar */}
        <section className="container py-10 md:py-14">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10 py-6 border-y border-border">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-5">
              <div className="flex items-center gap-2 uppercase text-[13px] font-bold text-muted-foreground">
                الفلاتر
                {activeFilters > 0 && (
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-burnt text-cream text-[10px] font-bold">
                    {activeFilters}
                  </span>
                )}
              </div>

              {/* Price Dropdown */}
              <Dropdown open={priceOpen} setOpen={setPriceOpen} trigger="السعر">
                <div className="p-6">
                  <div className="flex justify-between items-center mb-5">
                    <span className="text-[13px] font-bold text-muted-foreground uppercase">
                      نطاق السعر
                    </span>
                    <button
                      onClick={() => {
                        setMinPrice("");
                        setMaxPrice("");
                      }}
                      className="text-[13px] font-bold text-burnt underline bg-transparent border-none cursor-pointer"
                    >
                      إعادة تعيين
                    </button>
                  </div>
                  <div className="flex gap-3">
                    <input
                      type="number"
                      placeholder="الأدنى"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full text-[15px] p-3 rounded-xl border border-border focus:border-burnt outline-none transition-colors bg-sand/50"
                    />
                    <input
                      type="number"
                      placeholder="الأقصى"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full text-[15px] p-3 rounded-xl border border-border focus:border-burnt outline-none transition-colors bg-sand/50"
                    />
                  </div>
                </div>
              </Dropdown>

              {/* Category Dropdown */}
              <Dropdown
                open={categoryOpen}
                setOpen={setCategoryOpen}
                trigger={
                  selectedCategories.length > 0
                    ? `الفئة (${selectedCategories.length})`
                    : "الفئة"
                }
              >
                <div className="p-6">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[13px] font-bold text-muted-foreground uppercase">
                      {selectedCategories.length} مختار
                    </span>
                    <button
                      onClick={() => setSelectedCategories([])}
                      className="text-[13px] font-bold text-burnt underline bg-transparent border-none cursor-pointer"
                    >
                      إعادة تعيين
                    </button>
                  </div>
                  {categoriesData?.map((cat) => (
                    <label
                      key={cat.id}
                      className="flex items-center gap-3 cursor-pointer py-2 hover:translate-x-1 transition-transform"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat.name)}
                        onChange={() => toggleCategory(cat.name)}
                        className="w-5 h-5 accent-burnt"
                      />
                      <span className="text-[15px] font-medium text-foreground">
                        {cat.name}
                      </span>
                    </label>
                  ))}
                </div>
              </Dropdown>

              {/* Availability Dropdown */}
              <Dropdown
                open={availOpen}
                setOpen={setAvailOpen}
                trigger="التوفر"
              >
                <div className="p-6 space-y-3">
                  {[
                    { label: "الكل", value: false },
                    { label: "المتوفر فقط", value: true },
                  ].map((opt) => (
                    <label
                      key={opt.label}
                      className="flex items-center gap-3 cursor-pointer py-1"
                    >
                      <input
                        type="radio"
                        checked={onlyInStock === opt.value}
                        onChange={() => setOnlyInStock(opt.value)}
                        className="w-4 h-4 accent-burnt"
                      />
                      <span className="text-[15px] font-medium text-foreground">
                        {opt.label}
                      </span>
                    </label>
                  ))}
                </div>
              </Dropdown>

              {/* Reset All */}
              {activeFilters > 0 && (
                <button
                  onClick={resetFilters}
                  className="text-sm font-bold text-burnt hover:text-ink transition-colors underline"
                >
                  مسح الكل
                </button>
              )}
            </div>

            {/* Sort + Count */}
            <div className="flex items-center gap-6">
              <span className="text-[14px] font-bold text-muted-foreground uppercase">
                {sorted.length} منتج
              </span>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="appearance-none bg-sand/50 border border-border rounded-xl pr-4 pl-10 py-2.5 text-sm font-semibold text-ink focus:outline-none focus:border-ink cursor-pointer"
                >
                  {sortOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Active Chips */}
          {activeFilters > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {selectedCategories.map((c) => (
                <Chip key={c} onRemove={() => toggleCategory(c)}>
                  {c}
                </Chip>
              ))}
              {(minPrice || maxPrice) && (
                <Chip
                  onRemove={() => {
                    setMinPrice("");
                    setMaxPrice("");
                  }}
                >
                  {minPrice && maxPrice
                    ? `${minPrice} - ${maxPrice} ج.م`
                    : minPrice
                      ? `من ${minPrice} ج.م`
                      : `حتى ${maxPrice} ج.م`}
                </Chip>
              )}
              {onlyInStock && (
                <Chip onRemove={() => setOnlyInStock(false)}>المتوفر فقط</Chip>
              )}
            </div>
          )}

          {/* Grid */}
          {isLoading && page === 1 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] bg-sand animate-pulse rounded-2xl"
                />
              ))}
            </div>
          ) : isError ? (
            <p className="text-center text-muted-foreground py-20">
              تعذّر تحميل المنتجات
            </p>
          ) : sorted.length === 0 ? (
            <div className="text-center py-20 border-2 border-dashed border-border rounded-2xl">
              <h3 className="font-display font-bold text-xl text-ink mb-2">
                مفيش منتجات مطابقة
              </h3>
              <p className="text-muted-foreground text-sm mb-5">
                جرّب تعدّل الفلاتر أو امسحها كلها.
              </p>
              <button
                onClick={resetFilters}
                className="bg-ink text-cream px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-burnt transition-colors"
              >
                مسح الفلاتر
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-7">
              {sorted.map((p, i) => (
                <div key={p.id} className="relative">
                  {/* {!p.variants && (
                    <span className="absolute top-3 left-3 z-10 bg-cream/95 backdrop-blur text-ink text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border border-border">
                      نفذت الكمية
                    </span>
                  )} */}
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {(nextPage || prevPage || page > 1) && (
            <div className="flex items-center justify-between py-4 mt-16">
              <button
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                disabled={!prevPage}
                className="px-4 py-2.5 bg-ink border border-border rounded-xl text-sm text-cream disabled:opacity-30 disabled:cursor-not-allowed hover:bg-burnt transition-all"
              >
                السابق
              </button>
              <span className="text-sm text-muted-foreground">
                صفحة <span className="font-bold text-ink">{page}</span>
              </span>
              <button
                onClick={() => {
                  setPage((p) => p + 1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                disabled={!nextPage}
                className="px-4 py-2.5 bg-ink border border-border rounded-xl text-sm text-cream disabled:opacity-30 disabled:cursor-not-allowed hover:bg-burnt transition-all"
              >
                التالي
              </button>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ProductsPage;
