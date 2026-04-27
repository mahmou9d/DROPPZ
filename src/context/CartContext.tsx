/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import type { Product } from "@/lib/products";
import { cartAPI } from "@/api/cartApi";
import { storage } from "@/lib/storage";
import { variantIdForSize } from "@/lib/adaptProduct";
import { toast } from "@/hooks/use-toast";
import { fbTrack } from "@/lib/fbpixel";

export type CartItem = {
  id: string; // unique line id productId|size
  productId: string;
  apiProductId?: number;
  variantId?: number;
  serverItemId?: number; // returned by backend
  size: string;
  qty: number;
  // snapshot
  name: string;
  image: string;
  price: number;
  color?: string;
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
  getProduct: (productId: string) => {
    name: string;
    image: string;
    price: number;
    color?: string;
    id: string;
  } | undefined;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "blvck_cart_v2";
const DEVICE_KEY = "X-Device-ID";

const ensureDeviceId = () => {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id =
        (crypto as any)?.randomUUID?.() ||
        `dev-${Math.random().toString(36).slice(2)}-${Date.now()}`;
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
};

const isLoggedIn = () => !!storage.getToken("access");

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
    ensureDeviceId();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Failed to save cart items to localStorage", error);
    }
  }, [items]);

  const getProduct: CartContextType["getProduct"] = (productId) => {
    const it = items.find((i) => i.productId === productId);
    if (!it) return undefined;
    return {
      id: it.productId,
      name: it.name,
      image: it.image,
      price: it.price,
      color: it.color,
    };
  };

  const addItem: CartContextType["addItem"] = (product, size, qty = 1) => {
    const lineId = `${product.id}|${size}`;
    const variantId = variantIdForSize(
      (product as any).variants,
      size,
    );

    setItems((prev) => {
      const existing = prev.find((i) => i.id === lineId);
      if (existing) {
        return prev.map((i) =>
          i.id === lineId ? { ...i, qty: Math.min(10, i.qty + qty) } : i,
        );
      }
      return [
        ...prev,
        {
          id: lineId,
          productId: product.id,
          apiProductId: (product as any).apiId,
          variantId,
          size,
          qty,
          name: product.name,
          image: product.image,
          price: product.price,
          color: product.color,
        },
      ];
    });

    toast({
      title: "تمت الإضافة للسلة ✓",
      description: `${product.name} — مقاس ${size} × ${qty}`,
    });

    fbTrack("AddToCart", {
      content_ids: [String(product.id)],
      content_name: product.name,
      content_type: "product",
      value: Number(product.price) * qty,
      currency: "EGP",
      contents: [{ id: String(product.id), quantity: qty }],
    });

    // Sync with backend (best-effort) when logged in and we have a variant id
    if (isLoggedIn() && variantId) {
      cartAPI
        .addToCart({ variant_id: variantId, quantity: qty })
        .catch(() => {
          // silent
        });
    }
  };

  const removeItem = (id: string) => {
    const item = items.find((i) => i.id === id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (isLoggedIn() && item?.serverItemId) {
      cartAPI.removeItem(item.serverItemId).catch(() => {});
    }
  };

  const updateQty = (id: string, qty: number) => {
    const next = Math.max(1, Math.min(10, qty));
    const item = items.find((i) => i.id === id);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: next } : i)));
    if (isLoggedIn() && item?.serverItemId) {
      cartAPI
        .updateQuantity({ item_id: item.serverItemId, quantity: next })
        .catch(() => {});
    }
  };

  const clear = () => {
    setItems([]);
    if (isLoggedIn()) cartAPI.clearCart().catch(() => {});
  };

  const { count, subtotal } = useMemo(() => {
    let c = 0;
    let s = 0;
    for (const i of items) {
      c += i.qty;
      s += i.price * i.qty;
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
