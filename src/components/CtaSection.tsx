import { ArrowLeft, Flame, Tag, Clock } from "lucide-react";
import { Link } from "react-router-dom";

const CtaSection = () => {
  return (
    <section className="py-16 md:py-24" dir="rtl">
      <div className="container">
        <div className="relative flex flex-col lg:flex-row items-stretch overflow-hidden rounded-3xl bg-gradient-ink">
          {/* ===== Decorative blobs ===== */}
          <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-burnt/25 blur-[100px]" />
          <div className="pointer-events-none absolute bottom-0 right-0 w-80 h-80 rounded-full bg-burnt/15 blur-[80px]" />
          <div className="pointer-events-none absolute inset-0 bg-grain opacity-20" />

          {/* ===== Content column ===== */}
          <div className="relative z-10 flex flex-col justify-center gap-7 p-8 md:p-14 lg:p-16 lg:w-[55%]">
            {/* Badge */}
            <div className="flex items-center gap-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-burnt/40 bg-burnt/15 px-4 py-1.5 text-xs font-bold text-burnt-glow backdrop-blur-sm">
                <Flame className="h-3.5 w-3.5 shrink-0" />
                عرض ينتهي قريباً
              </span>
              {/* <span className="inline-flex items-center gap-1.5 text-xs text-cream/50">
                <Clock className="h-3 w-3" />
                <span>48 ساعة فقط</span>
              </span> */}
            </div>

            {/* Headline */}
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-burnt/70">
                عرض خاص · مجموعة الصيف
              </p>
              <h2 className="font-display font-black text-5xl md:text-6xl xl:text-7xl text-cream leading-[1.0] text-balance">
                اشتري{" "}
                <span className="relative inline-block text-burnt">اتنين</span>{" "}
                و&nbsp;الثالث{" "}
                <span className="relative">
                  <span className="relative z-10 underline decoration-burnt decoration-[5px] underline-offset-[10px]">
                    ببلاش
                  </span>
                </span>
              </h2>
            </div>

            {/* Body */}
            <p className="max-w-sm text-base md:text-lg text-cream/65 leading-relaxed">
              العرض ساري على كل تيشرتات المجموعة الجديدة. الخصم بيتطبق تلقائياً
              عند الدفع — متضيعش الفرصة!
            </p>

            {/* CTA row */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                to="/products"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-burnt px-8 py-4 text-base font-bold text-cream shadow-burnt transition-all duration-200 hover:bg-burnt-glow hover:scale-[1.03] active:scale-[0.98]"
              >
                استفيد من العرض
                <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
              </Link>
            </div>
          </div>

          {/* ===== Image column ===== */}
          <div className="relative hidden lg:block lg:w-[45%] min-h-[320px] lg:min-h-0">
            {/* Gradient overlay fading image into card at the sides */}
            <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-ink/60 to-transparent z-10 pointer-events-none" />
            <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-ink/30 to-transparent z-10 pointer-events-none lg:hidden" />

            <img
              src="/public/Gemini_Generated_Image_ovyphkovyphkovyp (1).png"
              alt="ملابس المجموعة الجديدة"
              className="h-full w-full object-cover object-center"
            />

            {/* Floating discount badge */}
            <div className="absolute top-6 left-6 z-20 flex flex-col items-center justify-center rounded-full bg-burnt shadow-burnt w-20 h-20 text-cream font-black leading-none">
              <span className="text-2xl">2+1</span>
              <span className="text-[20px] font-semibold tracking-wide">
                ببلاش
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaSection;
