import { Star, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { Product } from "@/type/type";


const ProductCard = ({ product }: { product: Product }) => {
  // const { addItem, setOpen } = useCart();

  return (
    <Link
      to={`/products/${product.id}`}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="group relative block"
    >
      <div className="relative overflow-hidden rounded-2xl bg-sand aspect-[4/5] mb-4 shadow-soft">
        {product.is_bestseller && (
          <span className="absolute top-3 right-3 z-10 bg-ink text-cream text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full">
            {product.is_bestseller}
          </span>
        )}
        <img
          src={product.thumbnail}
          alt={product.name}
          loading="lazy"
          width={800}
          height={1000}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <button className="absolute bottom-3 left-3 right-3 bg-ink text-cream py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 translate-y-16 group-hover:translate-y-0 transition-transform duration-500 shadow-elegant hover:bg-burnt">
          عرض التفاصيل
          <ShoppingBag className="w-4 h-4" />
        </button>
      </div>

      <div className="px-1">
        {product.average_rating && (
          <div className="flex items-center gap-1 mb-1.5">
            <Star className="w-3.5 h-3.5 fill-burnt text-burnt" />
            <span className="text-xs font-semibold text-foreground">
              {product.average_rating ? product.average_rating : null}
            </span>
            <span className="text-xs text-muted-foreground">
              {product.review_count ? product.review_count : null}
            </span>
          </div>
        )}
        <h3 className="font-display font-bold text-xl text-foreground mb-1 leading-tight group-hover:text-burnt transition-colors">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2">
          <span className="font-display font-black text-xl text-ink">
            {product.lowest_price} <span className="text-xl">ج.م</span>
          </span>
          {Number(product.highest_price) > Number(product.lowest_price) && (
            <span className="text-xl text-muted-foreground line-through">
              {product.highest_price}
              <span className="text-xl">ج.م</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
