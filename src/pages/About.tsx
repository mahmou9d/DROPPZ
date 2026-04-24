import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { Heart, Sparkles, Target, Users, Award, Leaf, Facebook, Instagram } from "lucide-react";

const values = [
  {
    icon: Sparkles,
    title: "تصميم بهوية",
    desc: "كل قطعة بتحكي حكاية من الشارع المصري بلمسة عصرية.",
  },
  {
    icon: Award,
    title: "خامة من الآخر",
    desc: "قطن 100٪ بوزن 240gsm — تيشرت يعيش معاك سنين.",
  },
  {
    icon: Heart,
    title: "صناعة محلية",
    desc: "بنشتغل مع ورش مصرية ونؤمن بدعم الصنايعية.",
  },
  {
    icon: Leaf,
    title: "مسؤولية بيئية",
    desc: "تغليف معاد تدويره وأصباغ آمنة على البشرة والكوكب.",
  },
];

const stats = [
  { value: "+5K", label: "عميل سعيد" },
  { value: "+10", label: "تصميم حصري" },
  { value: "4.9", label: "تقييم المتجر" },
  { value: "2026", label: "سنة التأسيس" },
];

const About = () => {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <PageHero
        eyebrow="من نحن"
        title="بنصمم ملابس تشبه الشارع اللي طلعنا منه"
        subtitle="DROPPZ مش مجرد براند تيشرتات — إحنا حركة Streetwear مصرية بتجمع بين خامة محترمة وتصاميم يتعبر عن جيل كامل."
      />

      {/* Story */}
      <section className="container py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
          <div>
            <span className="text-burnt font-bold text-xs tracking-widest uppercase mb-3 block">
              قصتنا
            </span>
            <h2 className="font-display font-black text-4xl md:text-5xl text-ink mb-6 leading-tight">
              من تيشرت واحد
              <br />
              لحركة شبابية كاملة.
            </h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                بدأنا سنة 2022 بفكرة بسيطة: ليه التيشرتات الحلوة لازم تيجي من
                برّه؟ كنا 3 أصحاب من القاهرة، مهووسين بالـ Streetwear وعارفين إن
                مصر فيها مواهب وخامات تقدر تنافس عالمياً.
              </p>
              <p>
                النهارده، DROPPZ وصلت لأكتر من 5 ألف عميل في كل محافظات مصر. كل
                تصميم بنطلعه بنفكر فيه كأنه هنلبسه إحنا — لأننا فعلاً بنلبسه.
              </p>
              <p className="font-semibold text-ink">
                مهمتنا: نخلي الستريت وير المصري حاجة العالم كله يتكلم عنها.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="bg-sand rounded-2xl p-6 text-center hover:bg-ink hover:text-cream transition-all duration-300 group"
              >
                <div className="font-display font-black text-4xl md:text-5xl text-ink group-hover:text-burnt transition-colors mb-1">
                  {s.value}
                </div>
                <div className="text-sm text-muted-foreground group-hover:text-cream/70">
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
          <div className="text-center mb-14 max-w-2xl mx-auto">
            <span className="text-burnt font-bold text-xs tracking-widest uppercase mb-3 block">
              قيمنا
            </span>
            <h2 className="font-display font-black text-4xl md:text-5xl text-ink leading-tight">
              اللي بنؤمن بيه
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
            {values.map((v, i) => (
              <div
                key={v.title}
                className="bg-cream rounded-2xl p-7 hover:shadow-elegant hover:-translate-y-1 transition-all duration-300 animate-fade-up"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-ink text-burnt flex items-center justify-center mb-4">
                  <v.icon className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-ink mb-2">
                  {v.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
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
            <Target className="w-12 h-12 text-burnt mx-auto mb-5" />
            <h2 className="font-display font-black text-4xl md:text-5xl mb-4 leading-tight">
              انضم للحركة
            </h2>
            <p className="text-cream/70 text-lg mb-8">
              تابعنا على السوشيال ميديا وكن أول من يعرف عن التصاميم الجديدة
              والعروض الحصرية.
            </p>
            <div className="flex justify-center gap-5">
            {[Facebook, Instagram].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-md hover:shadow-lg"
                style={{
                  backgroundColor: i === 0 ? "#1877F2" : "#E1306C", // Blue for FB, Pink for IG
                }}
              >
                <Icon className="w-8 h-8 text-white" />
              </a>
            ))}</div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
