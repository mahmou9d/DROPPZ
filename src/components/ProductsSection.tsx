import { ArrowLeft, Loader2 } from "lucide-react";
import ProductCard from "./ProductCard";
import { Link } from "react-router-dom";
import { useGetProducts } from "@/hooks/useProducts";

const ProductsSection = () => {
  const { data, isLoading, isError } = useGetProducts({ page: 1 });
  const items = (data?.products || []).slice(0, 8)

  return (
    <section id="products" className="py-16 md:py-24 bg-background">
      <div className="container">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-10 md:mb-14">
          <div>
            <span className="inline-block bg-burnt/10 text-burnt text-xs font-bold uppercase px-3 py-1.5 rounded-full mb-3">
              الأكثر مبيعاً
            </span>
            <h2 className="font-display font-black text-4xl md:text-5xl text-ink leading-tight">
              قطع <span className="text-burnt">لازم</span> تجربها
            </h2>
            <p className="text-muted-foreground mt-3 max-w-md">
              اختياراتنا الأكثر طلباً من العملاء. خامة ممتازة وتصاميم مميزة.
            </p>
          </div>
          <Link
            to="/products"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group inline-flex items-center gap-2 text-ink font-bold border-b-2 border-ink pb-1 hover:text-burnt hover:border-burnt transition-colors"
          >
            عرض كل المنتجات
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </Link>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-burnt" />
          </div>
        )}

        {isError && (
          <p className="text-center text-muted-foreground py-10">
            تعذّر تحميل المنتجات حالياً
          </p>
        )}

        {!isLoading && !isError && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-8">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductsSection;
