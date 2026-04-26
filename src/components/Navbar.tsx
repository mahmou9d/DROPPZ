import { cn } from "@/lib/utils";
import { ShoppingBag, Menu, User, X, LogOut } from "lucide-react";
import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/hooks/useAuth";


const navItems = [
  { to: "/", label: "الرئيسية" },
  { to: "/products", label: "المنتجات" },
  { to: "/about", label: "من نحن" },
];


const Navbar = () => {
   const [open, setOpen] = useState(false);
   const { count, setOpen: setCartOpen } = useCart();
   const { isAuthenticated, logout } = useAuth();
  return (
    <header className="sticky top-0 z-50 bg-cream/80 backdrop-blur-lg border-b border-border/50">
      <div className="container flex items-center justify-between h-16 md:h-20">
        {/* الجزء الأيسر: الشعار والقائمة (مساحة مرنة) */}
        <div className="md:flex-1 flex items-center">
          <button
            className="md:hidden text-ink"
            aria-label="القائمة"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <a
            href="/"
            className="hidden md:flex items-center gap-2 font-display font-black text-2xl  text-ink"
          >
            <img src="/logo1.png" alt="Logo" width={180} height={40} />
          </a>
        </div>

        {/* الجزء الأوسط: الروابط (متمركزة في المنتصف) */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "transition-colors hover:text-burnt",
                  isActive ? "text-burnt" : "text-foreground",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <a
          href="/"
          className="md:hidden font-display font-black text-2xl  text-ink"
        >
          <img src="/logo1.png" alt="Logo" width={120} height={30} />
        </a>
        {/* الجزء الأيمن: السلة (مساحة مرنة ومحاذاة لليسار/النهاية) */}
        <div className="md:flex-1 flex items-center justify-end gap-5 md:gap-4">
          {/* الشعار للموبايل (يظهر فقط في الشاشات الصغيرة) */}
          {isAuthenticated ? (
            <button
              onClick={() => logout()}
              className="text-ink hover:text-burnt transition-colors"
              aria-label="تسجيل الخروج"
              title="تسجيل الخروج"
            >
              <LogOut className="w-5 h-5" />
            </button>
          ) : (
            <Link
              to="/login"
              className="text-ink hover:text-burnt transition-colors"
              aria-label="حسابي"
            >
              <User className="w-5 h-5" />
            </Link>
          )}
          <button
            onClick={() => setCartOpen(true)}
            className="relative text-ink hover:text-burnt transition-colors"
            aria-label="السلة"
          >
            <ShoppingBag className="w-5 h-5" />
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-burnt text-cream text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center animate-fade-in">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-border/50 bg-cream animate-fade-in">
          <nav className="container py-4 flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "py-3 px-3 rounded-lg font-semibold transition-colors",
                    isActive
                      ? "bg-ink text-cream"
                      : "text-foreground hover:bg-sand",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="py-3 px-3 rounded-lg font-semibold text-burnt hover:bg-sand"
            >
              تسجيل الدخول
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
