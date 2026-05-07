import { ArrowLeft, Sparkles, Star } from "lucide-react";
import CountdownTimer from "./CountdownTimer";
import heroImg from "@/assets/hero-tshirt.jpg";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const HeroSection = () => {
  const items = [
    "خامة قطن 100%",
    "★",
    "شحن لكل مصر",
    "★",
    "إرجاع 14 يوم",
    "★",
    "تصاميم حصرية",
    "★",
  ];
  return (
    <section className="relative overflow-hidden bg-gradient-hero bg-grain">
      {/* decorative blobs */}
      {/* <div className="absolute -top-40 -left-40 w-96 h-96 bg-burnt/10 rounded-full blur-3xl" /> */}
      {/* <div className="absolute -bottom-40 -right-20 w-96 h-96 bg-olive/15 rounded-full blur-3xl" /> */}

      <div className="container relative grid lg:grid-cols-12 gap-10 lg:gap-8 items-center py-12 lg:py-10">
        {/* Text */}
        <div className="lg:col-span-7 order-2 lg:order-1 animate-fade-up">
          <h1 className="font-display font-black text-5xl md:text-7xl lg:text-8xl leading-[0.95] text-ink text-balance mb-6">
            منتجاتنا
            <span className="block mt-2">
              مش{" "}
              <span className="relative inline-block text-burnt overflow-visible">
                زي
                <svg
                  className="absolute -bottom-[1.3rem] left-0 w-full h-[20px]"
                  viewBox="0 0 100 8"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,5 Q25,0 50,4 T100,3"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    fill="none"
                  />
                </svg>
              </span>
              أي حد.
            </span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-xl mb-8 leading-relaxed">
            مجموعة جديدة من ملابس الكاجوال بتصاميم حصرية. خامة ثقيلة، وألوان مش
            هتلاقيها في حتة تانية.
          </p>

          <div className="mb-10">
            <CountdownTimer />
          </div>

          <div className="flex flex-wrap gap-4 mb-10">
            <Link
              to="/products"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="group inline-flex items-center gap-2 bg-ink text-cream px-7 py-4 rounded-xl font-bold text-base shadow-elegant hover:shadow-burnt hover:bg-burnt transition-all duration-300"
            >
              تسوق المجموعة
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Image */}
        <div className="lg:col-span-5 order-1 lg:order-2 relative animate-fade-in">
          <div className="relative">
            {/* Background card */}
            <div className="relative rounded-[2rem] overflow-hidden shadow-elegant">
              <img
                src={heroImg}
                alt="موديل يرتدي تيشرت "
                width={512}
                height={640}
                className="w-full object-cover"
              />
            </div>

            {/* Floating price card */}
            <div className="absolute -bottom-6 -left-4 md:-left-8 bg-cream rounded-2xl p-4 shadow-elegant border border-border/50 animate-float-slow">
              <p className="text-sm text-muted-foreground uppercase mb-1">
                كولكشن محدود
              </p>
              <p className="font-display font-black text-xl text-ink leading-none">
                اطلب <span className="text-burnt">دلوقتي</span>
              </p>
            </div>

            {/* Floating badge */}
            <div className="absolute -top-4 -right-4 md:-right-6 bg-burnt text-cream rounded-full w-24 h-24 flex flex-col items-center justify-center font-display font-black shadow-burnt animate-pulse-glow rotate-12">
              <span className="text-xl leading-none">عدد</span>
              <span className="text-2xl mt-1">محدود</span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-y border-ink/10 bg-ink/5 py-4 overflow-hidden flex">
        <motion.div
          className="flex gap-12 whitespace-nowrap font-display font-black text-2xl text-ink/70"
          animate={{ x: ["0%", "50%"] }} // بيتحرك لنص المسافة ويرجع بسرعة عشان يعمل Loop
          transition={{
            ease: "linear",
            duration: 12,
            repeat: Infinity,
          }}
        >
          {/* بنكرر البيانات مرتين بس عشان الـ Loop يكمل */}
          {[...items, ...items].map((t, i) => (
            <span key={i} className={i % 2 === 1 ? "text-burnt" : ""}>
              {t}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
