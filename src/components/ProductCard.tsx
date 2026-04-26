import { Star, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { Product } from "@/lib/products";
import { useCart } from "@/context/CartContext";
import { toast } from "@/hooks/use-toast";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CardProduct = Product & { apiId?: number; variants?: any[] };

const ProductCard = ({ product }: { product: CardProduct }) => {
  const { addItem, setOpen } = useCart();

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!product.inStock) {
      toast({ title: "نفذت الكمية", variant: "destructive" });
      return;
    }
    addItem(product, product.sizes[0], 1);
    setOpen(true);
  };
  return (
    <Link to={`/products/${product.id}`} className="group relative block">
      <div className="relative overflow-hidden rounded-2xl bg-sand aspect-[4/5] mb-4 shadow-soft">
        {product.badge && (
          <span className="absolute top-3 right-3 z-10 bg-ink text-cream text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full">
            {product.badge}
          </span>
        )}
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={800}
          height={1000}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <button
          onClick={handleAdd}
          className="absolute bottom-3 left-3 right-3 bg-ink text-cream py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 translate-y-16 group-hover:translate-y-0 transition-transform duration-500 shadow-elegant hover:bg-burnt"
        >
          <ShoppingBag className="w-4 h-4" />
          أضف للسلة
        </button>
      </div>

      <div className="px-1">
        <div className="flex items-center gap-1 mb-1.5">
          <Star className="w-3.5 h-3.5 fill-burnt text-burnt" />
          <span className="text-xs font-semibold text-foreground">
            {product.rating}
          </span>
          <span className="text-xs text-muted-foreground">
            ({product.reviews})
          </span>
        </div>
        <h3 className="font-display font-bold text-base text-foreground mb-1 leading-tight group-hover:text-burnt transition-colors">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2">
          <span className="font-display font-black text-lg text-ink">
            {product.price} <span className="text-xs">ج.م</span>
          </span>
          {product.oldPrice && (
            <span className="text-sm text-muted-foreground line-through">
              {product.oldPrice}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
