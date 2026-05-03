import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "أحمد محمود",
    location: "القاهرة",
    rating: 5,
    text: "الخامة تحفة فعلاً، تقيلة ومريحة. التيشرت لسه زي ما هو بعد كذا غسلة. هكرر الطلب أكيد.",
    initials: "أم",
  },
  {
    name: "سارة علي",
    location: "الإسكندرية",
    rating: 5,
    text: "التصاميم مختلفة وحلوة جداً، مش بتلاقيها في أي مكان تاني. الشحن كان سريع والتغليف شيك.",
    initials: "سع",
  },
  {
    name: "كريم حسن",
    location: "الجيزة",
    rating: 5,
    text: "أسعار ممتازة مقارنة بالجودة. المقاس مظبوط زي الموقع بالظبط. تجربة شراء محترمة.",
    initials: "كح",
  },
  {
    name: "منة الله طارق",
    location: "المنصورة",
    rating: 4,
    text: "الألوان حقيقية زي الصور تماماً. خدمة العملاء ردت عليا بسرعة لما سألت عن المقاس.",
    initials: "مط",
  },
  {
    name: "يوسف إبراهيم",
    location: "طنطا",
    rating: 5,
    text: "أحسن تيشرتات اشتريتها من فترة طويلة. الطباعة ثابتة والقماش مش بيكرمش بعد الغسيل.",
    initials: "يإ",
  },
  {
    name: "ندى مصطفى",
    location: "أسيوط",
    rating: 5,
    text: "الموقع سهل والطلب وصلني في يومين بس. هنصح كل صحابي يجربوا DROPPZ.",
    initials: "نم",
  },
];

const TestimonialsSection = () => {
  return (
    <section className="relative py-20 md:py-28 bg-cream overflow-hidden">
      <div className="absolute -top-32 -right-20 w-96 h-96 rounded-full bg-burnt/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-ink/5 blur-3xl" />

      <div className="container relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block text-burnt font-bold text-sm uppercase tracking-widest mb-3">
            آراء عملائنا
          </span>
          <h2 className="font-display font-black text-4xl md:text-5xl text-ink leading-tight mb-4">
            بيقولوا إيه عننا؟
          </h2>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
            تجارب حقيقية من عملاء جربوا DROPPZ وحبوا الجودة والتصاميم.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="group relative bg-background border border-border/60 rounded-2xl p-6 shadow-sm hover:shadow-elegant hover:-translate-y-1 transition-all duration-300"
            >
              <Quote className="absolute top-5 left-5 w-8 h-8 text-burnt/15 rotate-180" />

              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < t.rating
                        ? "fill-burnt text-burnt"
                        : "text-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>

              <p className="text-ink/80 text-sm md:text-base leading-relaxed mb-6 relative z-10">
                "{t.text}"
              </p>

              <div className="flex items-center gap-3 pt-4 border-t border-border/60">
                <div className="w-11 h-11 rounded-full bg-ink text-cream flex items-center justify-center font-display font-bold text-sm shrink-0">
                  {t.initials}
                </div>
                <div>
                  <p className="font-bold text-ink text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-8 md:gap-12 text-center">
          <div>
            <p className="font-display font-black text-3xl md:text-4xl text-ink">
              4.9<span className="text-burnt">/5</span>
            </p>
            <p className="text-xs text-muted-foreground mt-1">متوسط التقييم</p>
          </div>
          <div className="w-px h-12 bg-border" />
          <div>
            <p className="font-display font-black text-3xl md:text-4xl text-ink">
              +2,500
            </p>
            <p className="text-xs text-muted-foreground mt-1">عميل سعيد</p>
          </div>
          <div className="w-px h-12 bg-border" />
          <div>
            <p className="font-display font-black text-3xl md:text-4xl text-ink">
              98<span className="text-burnt">%</span>
            </p>
            <p className="text-xs text-muted-foreground mt-1">نسبة الرضا</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
