import { ArrowLeft, Flame } from "lucide-react";
import { Link } from "react-router-dom";

const CtaSection = () => {
  return (
    <section className="py-16 md:py-24">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-ink p-8 md:p-16 lg:p-20">
          {/* Decorative */}
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-burnt/30 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-20 w-96 h-96 bg-burnt/20 rounded-full blur-3xl" />
          <div className="absolute inset-0 bg-grain opacity-30" />

          <div className="relative max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-burnt/20 backdrop-blur text-burnt-glow border border-burnt/30 px-4 py-2 rounded-full text-xs font-bold mb-6">
              <Flame className="w-3.5 h-3.5" />
              عرض ينتهي قريباً
            </div>

            <h2 className="font-display font-black text-4xl md:text-6xl text-cream leading-[1.05] mb-5 text-balance">
              اشتري <span className="text-burnt">اتنين و</span>
              <br />
              الثالث <span className="underline decoration-burnt decoration-4 underline-offset-8">ببلاش</span>
            </h2>

            <p className="text-lg text-cream/70 mb-8 leading-relaxed max-w-xl">
              العرض ساري على كل تيشرتات المجموعة الجديدة. خصم بيتطبق تلقائياً
              عند الدفع. متضيعش الفرصة!
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                to="/products"
                className="group inline-flex items-center gap-2 bg-burnt hover:bg-burnt-glow text-cream px-8 py-4 rounded-xl font-bold text-base shadow-burnt transition-all hover:scale-[1.02]"
              >
                استفيد من العرض
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaSection;
