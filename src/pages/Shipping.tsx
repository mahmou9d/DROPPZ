import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import {
  Truck,
  Package,
  Clock,
  MapPin,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  CreditCard,
} from "lucide-react";
import PageHero from "@/components/PageHero";

const cities = [
  { name: "القاهرة الكبرى", days: "1-2 يوم", price: "50 ج" },
  { name: "الإسكندرية والدلتا", days: "2-3 أيام", price: "65 ج" },
  { name: "الصعيد", days: "3-4 أيام", price: "75 ج" },
  { name: "المحافظات الحدودية", days: "4-6 أيام", price: "90 ج" },
];

const steps = [
  {
    icon: Package,
    title: "تأكيد الطلب",
    desc: "بنراجع طلبك ونأكده خلال ساعتين من ساعة الشراء.",
  },
  {
    icon: Clock,
    title: "التحضير والتغليف",
    desc: "بنحضر طلبك بعناية في خلال 24 ساعة عمل.",
  },
  {
    icon: Truck,
    title: "الشحن",
    desc: "بنسلم طلبك لشركة الشحن وبتوصلك رسالة فيها رقم البوليصة.",
  },
  {
    icon: MapPin,
    title: "الاستلام",
    desc: "كابتن الشحن هيتواصل معاك قبل التسليم بساعة لتأكيد العنوان.",
  },
];

const Shipping = () => {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <PageHero
        eyebrow="الشحن والاستلام"
        title="من عندنا لباب بيتك"
        subtitle="بنوصلك أوردرك في كل محافظات مصر بأسعار مناسبة وفي أسرع وقت ممكن. ولو في أي مشكلة، فريقنا موجود علطول."
      />

      {/* Banners */}
      <section className="container -mt-10 relative z-20">
        <div className="grid md:grid-cols-3 gap-4 max-w-5xl mx-auto">
          {[
            {
              icon: Truck,
              title: "شحن مجاني",
              desc: "لطلبات أكتر من 500 جنيه",
            },
            {
              icon: RefreshCw,
              title: "إرجاع 14 يوم",
              desc: "بضمان استرجاع كامل",
            },
            {
              icon: CreditCard,
              title: "الدفع عند الاستلام",
              desc: "متاح في كل المحافظات",
            },
          ].map((b) => (
            <div
              key={b.title}
              className="bg-cream border border-border rounded-2xl p-6 shadow-soft flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-burnt/10 text-burnt flex items-center justify-center shrink-0">
                <b.icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-bold text-ink">{b.title}</h3>
                <p className="text-sm text-muted-foreground">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Process */}
      <section className="container py-20">
        <div className="text-center mb-14 max-w-2xl mx-auto">
          <span className="text-burnt font-bold text-2xl tracking-widest uppercase mb-3 block">
            رحلة طلبك
          </span>
          <h2 className="font-display font-black text-4xl md:text-5xl text-ink leading-tight">
            بنحط طلبك في أيد أمينة
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-6xl mx-auto">
          {steps.map((s, i) => (
            <div
              key={s.title}
              className="relative bg-sand/40 rounded-2xl p-6 hover:bg-ink hover:text-cream transition-all duration-300 group"
            >
              <div className="absolute top-4 left-4 font-display font-black text-4xl text-ink/10 group-hover:text-cream/10">
                0{i + 1}
              </div>
              <div className="w-12 h-12 rounded-xl bg-ink text-burnt group-hover:bg-burnt group-hover:text-ink flex items-center justify-center mb-4 transition-colors">
                <s.icon className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-xl mb-2">{s.title}</h3>
              <p className="text-sm text-muted-foreground group-hover:text-cream/70">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing table */}
      <section className="bg-sand/40 py-20">
        <div className="container">
          <div className="text-center mb-12 max-w-2xl mx-auto">
            <span className="text-burnt font-bold text-xs tracking-widest uppercase mb-3 block">
              الأسعار والمواعيد
            </span>
            <h2 className="font-display font-black text-4xl md:text-5xl text-ink leading-tight">
              بنوصل لكل مكان في مصر
            </h2>
          </div>

          <div className="max-w-3xl mx-auto bg-cream rounded-2xl overflow-hidden shadow-soft">
            <div className="grid grid-cols-3 bg-ink text-cream font-display font-bold p-4 text-sm md:text-base">
              <div>المنطقة</div>
              <div className="text-center">المدة</div>
              <div className="text-left">السعر</div>
            </div>
            {cities.map((c, i) => (
              <div
                key={c.name}
                className={`grid grid-cols-3 p-4 items-center ${i % 2 === 0 ? "bg-cream" : "bg-sand/30"}`}
              >
                <div className="font-semibold text-ink">{c.name}</div>
                <div className="text-center text-muted-foreground">
                  {c.days}
                </div>
                <div className="text-left font-bold text-burnt">{c.price}</div>
              </div>
            ))}
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6 max-w-xl mx-auto">
            * المواعيد تقديرية وقد تختلف بسبب ظروف خارجة عن إرادتنا (الأعياد،
            الطقس، إلخ).
          </p>
        </div>
      </section>

      {/* Returns */}
      <section className="container py-20">
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          <div className="bg-ink text-cream rounded-2xl p-8">
            <ShieldCheck className="w-10 h-10 text-burnt mb-4" />
            <h3 className="font-display font-black text-2xl mb-3">
              سياسة الإرجاع
            </h3>
            <ul className="space-y-2.5 text-cream/80 text-sm leading-relaxed">
              <li>• مدة الإرجاع 14 يوم من تاريخ الاستلام.</li>
              <li>• المنتج لازم يكون بحالته الأصلية وبتاجاته.</li>
              <li>• الإرجاع مجاني في حالة وجود عيب صناعة.</li>
              <li>• استرداد المبلغ خلال 5-7 أيام عمل.</li>
            </ul>
          </div>

          <div className="bg-sand rounded-2xl p-8">
            <AlertCircle className="w-10 h-10 text-burnt mb-4" />
            <h3 className="font-display font-black text-2xl text-ink mb-3">
              ملاحظات مهمة
            </h3>
            <ul className="space-y-2.5 text-muted-foreground text-sm leading-relaxed">
              <li>• تأكد من صحة عنوانك ورقم تليفونك قبل تأكيد الطلب.</li>
              <li>• لو مش هتقدر تستلم، ابلغنا قبل الشحن بـ 24 ساعة.</li>
              <li>• الدفع عند الاستلام متاح في كل مكان داخل مصر.</li>
              <li>• خدمة العملاء متاحة من 10ص لـ 10م.</li>
            </ul>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Shipping;
