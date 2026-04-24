import { Truck, ShieldCheck, RefreshCw, Headphones } from "lucide-react";

const features = [
  { icon: Truck, title: "شحن سريع", desc: "توصيل خلال 2-4 أيام لكل المحافظات" },
  { icon: ShieldCheck, title: "ضمان الجودة", desc: "خامة قطن 100% ثقيلة ومضمونة" },
  { icon: RefreshCw, title: "إرجاع مجاني", desc: "استبدال أو استرجاع خلال 14 يوم" },
  { icon: Headphones, title: "دعم 24/7", desc: "فريق خدمة عملاء جاهز يساعدك" },
];

const FeaturesSection = () => {
  return (
    <section className="py-16 md:py-20 bg-cream">
      <div className="container">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {features.map((f, i) => (
            <div
              key={i}
              className="group relative bg-sand/50 hover:bg-ink rounded-2xl p-6 md:p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-elegant overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-burnt/0 group-hover:bg-burnt/20 rounded-full blur-2xl transition-all duration-500" />
              <div className="relative w-12 h-12 rounded-xl bg-ink group-hover:bg-burnt text-cream flex items-center justify-center mb-4 transition-colors">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="relative font-display font-bold text-lg text-foreground group-hover:text-cream mb-1.5 transition-colors">
                {f.title}
              </h3>
              <p className="relative text-sm text-muted-foreground group-hover:text-cream/70 leading-relaxed transition-colors">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
