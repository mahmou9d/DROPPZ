import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import {
  ShieldCheck,
  Database,
  Cookie,
  UserCheck,
  Mail,
  Lock,
} from "lucide-react";

const sections = [
  {
    icon: Database,
    title: "1. البيانات اللي بنجمعها",
    body: [
      "الاسم، البريد الإلكتروني، رقم الموبايل، عنوان الشحن — وده عشان نقدر نوصلك طلبك ونتواصل معاك.",
      "تفاصيل الدفع بتتعالج عن طريق بوابات دفع آمنة، وإحنا مابنخزنش بيانات بطاقتك على سيرفراتنا.",
      "بيانات تصفح بسيطة (نوع الجهاز، صفحات شاهدتها) عشان نحسن تجربتك.",
    ],
  },
  {
    icon: UserCheck,
    title: "2. إزاي بنستخدم بياناتك",
    body: [
      "تنفيذ الطلبات وتوصيلها لعنوانك.",
      "إرسال تأكيدات الشحن وتحديثات الطلب.",
      "تحسين منتجاتنا وخدماتنا بناءً على تجربتك.",
      "إرسال عروض حصرية (بموافقتك فقط، وتقدر تلغي الاشتراك في أي وقت).",
    ],
  },
  {
    icon: Lock,
    title: "3. حماية بياناتك",
    body: [
      "كل البيانات بتتنقل عن طريق اتصال مشفر (HTTPS/SSL).",
      "بنستخدم أعلى معايير الأمان لحماية معلوماتك من الوصول غير المصرح به.",
      "محدش من خارج فريق BLVCK يقدر يوصل لبياناتك بدون إذن صريح منك.",
    ],
  },
  {
    icon: Cookie,
    title: "4. الكوكيز (Cookies)",
    body: [
      "بنستخدم كوكيز عشان نتذكر تفضيلاتك ونحلل تجربة الموقع.",
      "تقدر تعطل الكوكيز من إعدادات المتصفح، بس ده ممكن يأثر على بعض الخصائص.",
    ],
  },
  {
    icon: UserCheck,
    title: "5. حقوقك",
    body: [
      "ليك الحق في الوصول لبياناتك وتعديلها أو حذفها في أي وقت.",
      "ليك الحق في الاعتراض على معالجة بياناتك لأغراض تسويقية.",
      "ليك الحق في طلب نسخة من كل بياناتك المخزنة عندنا.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "6. مشاركة البيانات مع أطراف تالتة",
    body: [
      "بنشارك عنوانك ورقم تليفونك مع شركات الشحن فقط لتوصيل طلبك.",
      "بنستخدم خدمات تحليلات (زي Google Analytics) بشكل مجهول.",
      "ما بنبيعش بياناتك لأي طرف تالت تحت أي ظرف.",
    ],
  },
];

const Privacy = () => {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <PageHero
        eyebrow="الخصوصية"
        title="خصوصيتك أمانة عندنا"
        subtitle="إحنا في BLVCK بنحترم خصوصيتك وبنحمي بياناتك بأعلى المعايير. اقرأ السياسة بالكامل عشان تفهم إزاي بنتعامل مع معلوماتك."
      >
        <p className="text-cream/50 text-sm mt-6">آخر تحديث: 24 أبريل 2026</p>
      </PageHero>

      {/* Intro card */}
      <section className="container -mt-10 relative z-20">
        <div className="max-w-3xl mx-auto bg-cream shadow-inner shadow-burnt/30 border-2 border-burnt/30 rounded-2xl p-6 flex items-start gap-4">
          <ShieldCheck className="w-8 h-8 text-burnt shrink-0 mt-1" />
          <div>
            <h3 className="font-display font-bold text-ink mb-1">
              الخلاصة في سطر:
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              بنجمع بس البيانات اللي محتاجينها عشان نوصلك طلبك ونحسن تجربتك. ما
              بنبعش بياناتك لحد، وتقدر تطلب حذفها في أي وقت.
            </p>
          </div>
        </div>
      </section>

      {/* Sections */}
      <section className="container py-16">
        <div className="max-w-3xl mx-auto space-y-6">
          {sections.map((s, i) => (
            <article
              key={s.title}
              className="bg-cream border border-border rounded-2xl p-7 hover:shadow-soft transition-shadow animate-fade-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-ink text-burnt flex items-center justify-center shrink-0">
                  <s.icon className="w-5 h-5" />
                </div>
                <h2 className="font-display font-black text-xl md:text-2xl text-ink">
                  {s.title}
                </h2>
              </div>
              <ul className="space-y-2.5 text-muted-foreground leading-relaxed text-sm md:text-base pr-14">
                {s.body.map((p, idx) => (
                  <li
                    key={idx}
                    className="relative pr-4 before:content-['•'] before:absolute before:right-0 before:text-burnt before:font-bold"
                  >
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="container pb-20">
        <div className="max-w-3xl mx-auto bg-ink text-cream rounded-2xl p-8 md:p-10 text-center">
          <Mail className="w-10 h-10 text-burnt mx-auto mb-4" />
          <h3 className="font-display font-black text-2xl md:text-3xl mb-3">
            عندك سؤال عن خصوصيتك؟
          </h3>
          <p className="text-cream/70 mb-6 max-w-lg mx-auto">
            فريقنا متاح للرد على أي استفسار خاص ببياناتك أو حقوقك.
          </p>
          <a
            href="mailto:privacy@droppz.eg"
            className="inline-flex items-center gap-2 bg-burnt hover:bg-burnt-glow text-cream font-bold px-8 py-3.5 rounded-xl transition-all hover:shadow-burnt"
          >
            <Mail className="w-4 h-4" />
            privacy@droppz.eg
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Privacy;
