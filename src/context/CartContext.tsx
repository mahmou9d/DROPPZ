import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { Product, products } from "@/lib/products";

export type CartItem = {
  id: string; // unique line id productId|size
  productId: string;
  size: string;
  qty: number;
};

type CartContextType = {
  items: CartItem[];
  open: boolean;
  setOpen: (v: boolean) => void;
  addItem: (product: Product, size: string, qty?: number) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  getProduct: (productId: string) => Product | undefined;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "blvck_cart_v1";

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const getProduct = (productId: string) =>
    products.find((p) => p.id === productId);

  const addItem: CartContextType["addItem"] = (product, size, qty = 1) => {
    const lineId = `${product.id}|${size}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.id === lineId);
      if (existing) {
        return prev.map((i) =>
          i.id === lineId ? { ...i, qty: Math.min(10, i.qty + qty) } : i,
        );
      }
      return [...prev, { id: lineId, productId: product.id, size, qty }];
    });
  };

  const removeItem = (id: string) =>
    setItems((prev) => prev.filter((i) => i.id !== id));
  const updateQty = (id: string, qty: number) =>
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, qty: Math.max(1, Math.min(10, qty)) } : i,
      ),
    );
  const clear = () => setItems([]);

  const { count, subtotal } = useMemo(() => {
    let c = 0;
    let s = 0;
    for (const i of items) {
      c += i.qty;
      const p = getProduct(i.productId);
      if (p) s += p.price * i.qty;
    }
    return { count: c, subtotal: s };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        open,
        setOpen,
        addItem,
        removeItem,
        updateQty,
        clear,
        count,
        subtotal,
        getProduct,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
