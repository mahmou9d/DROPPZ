const features = [
  {
    num: "2",
    unit: "-4",
    unitColor: "#FF6B35",
    label: "يوم",
    title: "شحن لكل مصر",
    desc: "تتابع طلبك خطوة بخطوة لحد ما يوصل بابك",
    dark: true,
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-[22px] h-[22px] fill-none stroke-[#FF6B35] stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
      >
        <rect x="1" y="3" width="15" height="13" rx="1" />
        <path d="M16 8h4l3 5v5h-7V8z" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    ),
  },
  {
    num: "100",
    unit: "%",
    unitColor: "inherit",
    label: "قطن طبيعي",
    title: "ضمان الجودة",
    desc: "خامة ما بتبهتش وما بتتمدش، بتفضل زيها بعد مية غسلة",
    dark: false,
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-[22px] h-[22px] fill-none stroke-[#1C1C1C] stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    num: "14",
    unit: " يوم",
    unitColor: "inherit",
    unitSize: "text-lg",
    label: "ضمان الإرجاع",
    title: "مش عجبك؟ ارجعه",
    desc: "بدون أسئلة، بدون رسوم، كامل فلوسك راجعة",
    dark: false,
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-[22px] h-[22px] fill-none stroke-[#1C1C1C] stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
      >
        <polyline points="1 4 1 10 7 10" />
        <path d="M3.51 15a9 9 0 1 0 .49-4.5" />
      </svg>
    ),
  },
  {
    num: "24",
    unit: "/7",
    unitColor: "#FF6B35",
    label: "دعم فوري",
    title: "إحنا موجودين",
    desc: "واتساب وانستاجرام — رد في أقل من ساعة",
    dark: true,
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-[22px] h-[22px] fill-none stroke-[#FF6B35] stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
      >
        <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z" />
        <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
      </svg>
    ),
  },
];

const FeaturesSection = () => {
  return (
    <section className="bg-[#F5F0EB] px-6 py-12" dir="rtl">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {features.map((f, i) => (
          <div
            key={i}
            className={`rounded-2xl p-6 flex flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-1 ${
              f.dark ? "bg-[#1C1C1C]" : "bg-white border border-[#E5DFD9]"
            }`}
          >
            {/* Top row */}
            <div className="flex items-center justify-between mb-7">
              <div
                className={`w-2.5 h-2.5 rounded-full ${
                  f.dark ? "bg-[#3A3A3A]" : "bg-[#E5DFD9]"
                }`}
              />
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                  f.dark ? "bg-[#2E2E2E]" : "bg-[#F5F0EB]"
                }`}
              >
                {f.icon}
              </div>
            </div>

            {/* Number */}
            <div
              className="text-[52px] font-black leading-none tracking-[-3px] mb-1"
              style={{ color: f.dark ? "#fff" : "#1C1C1C" }}
            >
              {f.num}
              <span
                className={`${f.unitSize ?? "text-3xl"} ml-1 font-bold tracking-normal`}
                style={{
                  color:
                    f.unitColor === "inherit"
                      ? f.dark
                        ? "#fff"
                        : "#1C1C1C"
                      : f.unitColor,
                }}
              >
                {f.unit}
              </span>
            </div>

            {/* Label */}
            <div
              className="text-[11px] font-bold tracking-[1.5px] uppercase mb-0"
              style={{ color: f.dark ? "#666" : "#aaa" }}
            >
              {f.label}
            </div>

            {/* Title */}
            <div
              className="text-[15px] font-bold mt-3 mb-1.5"
              style={{ color: f.dark ? "#fff" : "#1C1C1C" }}
            >
              {f.title}
            </div>

            {/* Desc */}
            <div className="text-[12.5px] leading-relaxed text-[#888]">
              {f.desc}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FeaturesSection;
