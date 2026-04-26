import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Filter, X, SlidersHorizontal, Search, ChevronDown, Home, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { categories, colors, type ProductCategory } from "@/lib/products";
import { useGetProducts } from "@/hooks/useProducts";
import { adaptProduct } from "@/lib/adaptProduct";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating" | "newest";

const sortOptions: { value: SortKey; label: string }[] = [
  { value: "featured", label: "المميز" },
  { value: "newest", label: "الأحدث" },
  { value: "price-asc", label: "السعر: من الأقل" },
  { value: "price-desc", label: "السعر: من الأعلى" },
  { value: "rating", label: "الأعلى تقييماً" },
];

const ProductsPage = () => {
  const [category, setCategory] = useState<ProductCategory | "all">("all");
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(700);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: apiData, isLoading, isError } = useGetProducts({ all: true, search: search || undefined });
  const products = useMemo(() => (apiData?.products || []).map(adaptProduct), [apiData]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (selectedColors.length && !selectedColors.includes(p.color)) return false;
      if (p.price > maxPrice) return false;
      if (onlyInStock && !p.inStock) return false;
      if (search && !p.name.includes(search)) return false;
      return true;
    });
    switch (sort) {
      case "price-asc": list = [...list].sort((a, b) => a.price - b.price); break;
      case "price-desc": list = [...list].sort((a, b) => b.price - a.price); break;
      case "rating": list = [...list].sort((a, b) => b.rating - a.rating); break;
      case "newest": list = [...list].reverse(); break;
    }
    return list;
  }, [category, selectedColors, maxPrice, onlyInStock, search, sort]);

  const toggleColor = (c: string) =>
    setSelectedColors((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const resetFilters = () => {
    setCategory("all");
    setSelectedColors([]);
    setMaxPrice(700);
    setOnlyInStock(false);
    setSearch("");
  };

  const activeCount =
    (category !== "all" ? 1 : 0) +
    selectedColors.length +
    (onlyInStock ? 1 : 0) +
    (maxPrice < 700 ? 1 : 0) +
    (search ? 1 : 0);

  const Sidebar = (
    <aside className="space-y-8">
      {/* Search */}
      <div>
        <label className="text-xs font-bold text-ink uppercase  mb-3 block">بحث</label>
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن منتج..."
            className="w-full bg-sand/50 border border-border rounded-xl pr-10 pl-4 py-2.5 text-sm focus:outline-none focus:border-ink transition-colors"
          />
        </div>
      </div>

      {/* Categories */}
      <div>
        <h4 className="text-xs font-bold text-ink uppercase  mb-3">الفئة</h4>
        <ul className="space-y-1">
          {categories.map((c) => {
            const active = category === c.value;
            return (
              <li key={c.value}>
                <button
                  onClick={() => setCategory(c.value)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    active ? "bg-ink text-cream" : "text-foreground hover:bg-sand/70"
                  }`}
                >
                  <span>{c.label}</span>
                  <span className={`text-xs ${active ? "text-cream/70" : "text-muted-foreground"}`}>
                    {c.value === "all" ? products.length : products.filter((p) => p.category === c.value).length}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Colors */}
      <div>
        <h4 className="text-xs font-bold text-ink uppercase  mb-3">اللون</h4>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => {
            const active = selectedColors.includes(c);
            return (
              <button
                key={c}
                onClick={() => toggleColor(c)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all ${
                  active
                    ? "bg-burnt text-cream border-burnt"
                    : "bg-transparent text-foreground border-border hover:border-ink"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold text-ink uppercase ">السعر</h4>
          <span className="text-xs font-semibold text-burnt">حتى {maxPrice} ج.م</span>
        </div>
        <input
          type="range"
          min={200}
          max={700}
          step={10}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-ink"
        />
        <div className="flex justify-between text-[10px] text-muted-foreground mt-1.5 font-semibold">
          <span>200 ج.م</span>
          <span>700 ج.م</span>
        </div>
      </div>

      {/* In stock */}
      <label className="flex items-center gap-3 cursor-pointer group">
        <span className="relative">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="sr-only peer"
          />
          <span className="w-5 h-5 rounded-md border-2 border-border peer-checked:bg-ink peer-checked:border-ink flex items-center justify-center transition-colors">
            <svg className="w-3 h-3 text-cream opacity-0 peer-checked:opacity-100" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
        </span>
        <span className="text-sm font-semibold text-foreground">المتوفر فقط</span>
      </label>

      {activeCount > 0 && (
        <button
          onClick={resetFilters}
          className="w-full text-sm font-bold text-burnt hover:text-ink border-2 border-dashed border-border hover:border-ink rounded-xl py-2.5 transition-colors"
        >
          مسح الفلاتر ({activeCount})
        </button>
      )}
    </aside>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* Page header */}
        <section className="bg-gradient-hero bg-grain border-b border-border/50">
          <div className="container py-12 md:py-16">
            <nav className="flex items-center gap-2 text-xs font-semibold text-muted-foreground mb-5">
              <Link to="/" className="flex items-center gap-1 hover:text-burnt transition-colors">
                <Home className="w-3.5 h-3.5" />
                الرئيسية
              </Link>
              <span>/</span>
              <span className="text-ink">المنتجات</span>
            </nav>

            <div className="flex items-end justify-between flex-wrap gap-4">
              <div>
                <span className="inline-block bg-ink text-cream text-[10px] font-bold uppercase px-3 py-1.5 rounded-full mb-3">
                  {filtered.length} منتج
                </span>
                <h1 className="font-display font-black text-4xl md:text-6xl text-ink leading-tight">
                  كل <span className="text-burnt">المنتجات</span>
                </h1>
                <p className="text-muted-foreground mt-3 max-w-lg">
                  استكشف مجموعتنا الكاملة من التيشرتات والهوديز بخامات ثقيلة وتصاميم حصرية.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Toolbar + Grid */}
        <section className="container py-10 md:py-14">
          <div className="grid lg:grid-cols-[260px_1fr] gap-10">
            {/* Desktop sidebar */}
            <div className="hidden lg:block sticky top-24 self-start">{Sidebar}</div>

            <div>
              {/* Toolbar */}
              <div className="flex items-center justify-between gap-3 mb-6 pb-5 border-b border-border">
                <button
                  onClick={() => setMobileOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 bg-ink text-cream px-4 py-2.5 rounded-xl font-bold text-sm"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  فلترة
                  {activeCount > 0 && (
                    <span className="bg-burnt text-cream text-[10px] w-5 h-5 rounded-full flex items-center justify-center">
                      {activeCount}
                    </span>
                  )}
                </button>

                <p className="hidden lg:block text-sm text-muted-foreground">
                  عرض <span className="font-bold text-ink">{filtered.length}</span> من{" "}
                  <span className="font-bold text-ink">{products.length}</span> منتج
                </p>

                <div className="relative">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                    className="appearance-none bg-sand/50 border border-border rounded-xl pr-4 pl-10 py-2.5 text-sm font-semibold text-ink focus:outline-none focus:border-ink cursor-pointer"
                  >
                    {sortOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        ترتيب: {o.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>

              {/* Active chips */}
              {activeCount > 0 && (
                <div className="flex flex-wrap items-center gap-2 mb-6">
                  {category !== "all" && (
                    <Chip onRemove={() => setCategory("all")}>
                      {categories.find((c) => c.value === category)?.label}
                    </Chip>
                  )}
                  {selectedColors.map((c) => (
                    <Chip key={c} onRemove={() => toggleColor(c)}>{c}</Chip>
                  ))}
                  {maxPrice < 700 && <Chip onRemove={() => setMaxPrice(700)}>حتى {maxPrice} ج.م</Chip>}
                  {onlyInStock && <Chip onRemove={() => setOnlyInStock(false)}>المتوفر فقط</Chip>}
                  {search && <Chip onRemove={() => setSearch("")}>"{search}"</Chip>}
                </div>
              )}

              {/* Grid */}
              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-burnt" />
                </div>
              ) : isError ? (
                <p className="text-center text-muted-foreground py-20">تعذّر تحميل المنتجات</p>
              ) : filtered.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed border-border rounded-2xl">
                  <Filter className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-display font-bold text-xl text-ink mb-2">مفيش منتجات مطابقة</h3>
                  <p className="text-muted-foreground text-sm mb-5">جرّب تعدّل الفلاتر أو امسحها كلها.</p>
                  <button
                    onClick={resetFilters}
                    className="bg-ink text-cream px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-burnt transition-colors"
                  >
                    مسح الفلاتر
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-5 md:gap-7">
                  {filtered.map((p) => (
                    <div key={p.id} className="relative">
                      {!p.inStock && (
                        <span className="absolute top-3 left-3 z-10 bg-cream/95 backdrop-blur text-ink text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border border-border">
                          نفذت الكمية
                        </span>
                      )}
                      <ProductCard product={p} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Mobile filter drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-[88%] max-w-sm bg-cream shadow-elegant overflow-y-auto animate-fade-in">
            <div className="sticky top-0 bg-cream border-b border-border flex items-center justify-between p-4 z-10">
              <h3 className="font-display font-black text-lg text-ink">الفلاتر</h3>
              <button onClick={() => setMobileOpen(false)} className="w-9 h-9 rounded-full bg-sand flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">{Sidebar}</div>
            <div className="sticky bottom-0 bg-cream border-t border-border p-4">
              <button
                onClick={() => setMobileOpen(false)}
                className="w-full bg-ink text-cream py-3.5 rounded-xl font-bold"
              >
                عرض {filtered.length} منتج
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

const Chip = ({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) => (
  <span className="inline-flex items-center gap-1.5 bg-sand text-ink text-xs font-semibold px-3 py-1.5 rounded-full">
    {children}
    <button onClick={onRemove} className="hover:text-burnt" aria-label="إزالة">
      <X className="w-3 h-3" />
    </button>
  </span>
);

export default ProductsPage;
