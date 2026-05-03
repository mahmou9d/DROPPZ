import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import {
  Heart,
  Sparkles,
  Target,
  Users,
  Award,
  Leaf,
  Facebook,
  Instagram,
} from "lucide-react";

const values = [
  {
    icon: Sparkles,
    title: "تصاميم مختارة بعناية",
    desc: "كل قطعة بتدخل المتجر بتعدي معايير اختيار صارمة — في التصميم والخامة والتفاصيل.",
  },
  {
    icon: Award,
    title: "جودة مضمونة",
    desc: "قطن 100٪  — نختار خاماتنا بناءً على المتانة والراحة، مش السعر.",
  },
  {
    icon: Heart,
    title: "توصيل لكل مصر",
    desc: "بنوصلك أينما كنت في جميع محافظات مصر، مع تغليف أنيق يحافظ على المنتج.",
  },
  {
    icon: Leaf,
    title: "تغليف صديق للبيئة",
    desc: "نستخدم مواد تغليف معاد تدويرها وأصباغ آمنة — التزام بالجودة يشمل البيئة أيضاً.",
  },
];

const stats = [
  { value: "+50", label: "طلب تم تسليمه" },
  { value: "+5", label: "منتج متاح" },
  { value: "4.7", label: "متوسط تقييم العملاء" },
  { value: "2026", label: "عام التأسيس" },
];

const About = () => {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <PageHero
        eyebrow="من نحن"
        title="متجر تيشرتات مصري — جودة عالية بسعر منافس"
        subtitle="DROPPZ متجر متخصص في تيشرتات الـ Streetwear عالية الجودة، مصنوعة محلياً ومتاحة للتوصيل لجميع محافظات مصر."
      />

      {/* Story */}
      <section className="container py-20">
        <div className="grid md:grid-cols-2 gap-16 items-center max-w-5xl mx-auto">
          <div>
            {/* Eyebrow */}
            <span className="text-burnt font-bold text-xs tracking-[0.2em] uppercase mb-4 block">
              قصتنا
            </span>

            {/* Headline — أكبر وأوضح */}
            <h2 className="font-display font-black text-5xl md:text-6xl text-ink mb-8 leading-[1.1]">
              متجر بدأ صغيراً
              <br />
              <span className="text-burnt">وخدم أكثر من 50 </span> عميل.
            </h2>

            <div className="space-y-5">
              <p className="text-base md:text-lg text-ink/70 leading-[1.9]">
                أسسنا DROPPZ عام 2026 بهدف واحد: توفير تيشرتات عالية الجودة
                بتصاميم عصرية، مصنوعة في مصر، وبسعر في متناول الجميع.
              </p>
              <p className="text-base md:text-lg text-ink/70 leading-[1.9]">
                نختار كل منتج بعناية قبل إضافته للمتجر، ونتأكد من أن كل طلب يصل
                لعميلنا بالحالة المثالية وفي الوقت المحدد.
              </p>

              <blockquote className="border-r-4 border-burnt pr-5 mt-6">
                <p className="text-xl md:text-2xl font-display font-bold text-ink leading-snug">
                  "هدفنا أن تكون تجربة الشراء من DROPPZ بسيطة وموثوقة في كل
                  مرة."
                </p>
              </blockquote>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="bg-sand rounded-2xl p-6 text-center hover:bg-ink hover:text-cream transition-all duration-300 group"
              >
                <div className="font-display font-black text-4xl md:text-5xl text-ink group-hover:text-burnt transition-colors mb-2 leading-none">
                  {s.value}
                </div>
                <div className="text-sm font-medium text-ink/50 group-hover:text-cream/60 tracking-wide mt-1">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-sand/40 py-20">
        <div className="container">
          {/* Section header */}
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <span className="text-burnt font-bold text-xs tracking-[0.2em] uppercase mb-4 block">
              قيمنا
            </span>
            <h2 className="font-display font-black text-4xl md:text-5xl text-ink leading-tight">
              ليه تتسوق من عندنا؟
            </h2>
            <p className="text-ink/60 mt-4 text-base md:text-lg leading-relaxed">
              أربعة أسباب تجعل DROPPZ الخيار الأول لتيشرتات الـ Streetwear في
              مصر.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
            {values.map((v, i) => (
              <div
                key={v.title}
                className="bg-cream rounded-2xl p-7 hover:shadow-elegant hover:-translate-y-1 transition-all duration-300 animate-fade-up"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-ink text-burnt flex items-center justify-center mb-5">
                  <v.icon className="w-6 h-6" />
                </div>
                {/* Card title — أوضح */}
                <h3 className="font-display font-bold text-xl text-ink mb-3 leading-tight">
                  {v.title}
                </h3>
                {/* Card desc — أكبر شوية وأسهل قراءة */}
                <p className="text-sm md:text-base text-ink/60 leading-[1.8]">
                  {v.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission CTA */}
      <section className="container py-20">
        <div className="relative bg-ink rounded-3xl overflow-hidden p-10 md:p-16 text-center">
          <div className="absolute inset-0 bg-grain opacity-20" />
          <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-burnt/30 blur-3xl" />
          <div className="absolute -bottom-20 -right-20 w-72 h-72 rounded-full bg-burnt-glow/20 blur-3xl" />

          <div className="relative z-10 max-w-2xl mx-auto text-cream">
            <Target className="w-12 h-12 text-burnt mx-auto mb-6" />

            <h2 className="font-display font-black text-5xl md:text-6xl mb-4 leading-tight">
              تابع أحدث المنتجات
            </h2>

            <p className="text-cream/60 text-lg md:text-xl mb-10 leading-[1.8] max-w-lg mx-auto">
              تابع صفحاتنا على السوشيال ميديا لتعرف أول بأول عن المنتجات الجديدة
              والعروض والخصومات الحصرية.
            </p>

            <div className="flex justify-center gap-5">
              {[Facebook, Instagram].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-md hover:shadow-lg"
                  style={{
                    backgroundColor: i === 0 ? "#1877F2" : "#E1306C",
                  }}
                >
                  <Icon className="w-8 h-8 text-white" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
