import { useAuth } from "@/hooks/useAuth";
import { useGetCategory } from "@/hooks/useDashboard";
import { Instagram, Facebook } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  const user = localStorage.getItem("access");
  const { data: categories = [] } = useGetCategory();

  const columns = [
    {
      title: "تسوق",
      links: [
        { label: "كل المنتجات", to: "/products" },
        ...categories.map((cat) => ({
          label: cat.name_ar || cat.name,
          to: `/products?category=${encodeURIComponent(cat.name)}`,
        })),
      ],
    },
    {
      title: "الشركة",
      links: [
        { label: "من نحن و تواصل معنا", to: "/about" },
        user
          ? { label: "تسجيل خروج", to: "/logout" }
          : { label: "تسجيل الدخول", to: "/login" },
        // user ? null : { label: "إنشاء حساب", to: "/register" },
      ],
    },
    {
      title: "الدعم",
      links: [
        { label: "الشحن والاستلام", to: "/shipping" },
        { label: "سياسة الخصوصية", to: "/privacy" },
      ],
    },
  ];
  return (
    <footer className="bg-ink text-cream/70 pt-16 pb-8">
      <div className="container">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          <div>
            <a
              href="/"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="font-display font-black text-3xl  text-cream block mb-4"
            >
              <img src="/logo2.png" alt="Logo" width={180} height={40} />
            </a>
            <p className="text-sm leading-relaxed">
              منتجات بهوية مصرية. خامة ثقيلة وتصاميم حصرية.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-display font-bold text-cream mb-4">
                {col.title}
              </h4>
              <ul className="space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      onClick={() =>
                        window.scrollTo({ top: 0, behavior: "smooth" })
                      }
                      className="hover:text-burnt transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-cream/10 pt-6 flex flex-wrap items-center justify-center md:justify-between gap-4 text-sm">
          <p>© {new Date().getFullYear()} DROPPZ جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-3">
            {[
              {
                Icon: Facebook,
                href: "https://www.facebook.com/people/Droppz/61588927311445/",
              },
              { Icon: Instagram, href: "https://www.instagram.com/dropp0z/" },
            ].map(({ Icon, href }, i) => (
              <a
                key={i}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-cream/15 flex items-center justify-center hover:bg-burnt hover:border-burnt transition-colors"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
