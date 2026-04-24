import { ArrowLeft } from "lucide-react";
import ProductCard from "./ProductCard";
import { products } from "@/lib/products";
import { Link } from "react-router-dom";

const ProductsSection = () => {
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
          <Link to="/products" className="group inline-flex items-center gap-2 text-ink font-bold border-b-2 border-ink pb-1 hover:text-burnt hover:border-burnt transition-colors">
            عرض كل المنتجات
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-8">
          {products.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
