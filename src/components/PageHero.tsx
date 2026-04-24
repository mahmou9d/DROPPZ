import { ReactNode } from "react";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

const PageHero = ({ eyebrow, title, subtitle, children }: PageHeroProps) => {
  return (
    <section className="relative bg-ink text-cream overflow-hidden">
      <div className="absolute inset-0 bg-gradient-ink" />
      <div className="absolute inset-0 bg-grain opacity-20" />
      <div className="absolute -top-20 left-1/3 w-96 h-96 rounded-full bg-burnt/20 blur-3xl" />
      <div className="absolute -bottom-32 -right-20 w-[28rem] h-[28rem] rounded-full bg-burnt-glow/15 blur-3xl" />

      <div className="container relative z-10 py-20 md:py-28 text-center">
        <span className="inline-block text-burnt font-bold text-5xl tracking-[0.3em] uppercase mb-4">
          {eyebrow}
        </span>
        <h1 className="font-display font-black text-3xl md:text-3xl lg:text-7xl leading-[1.1] mb-5 text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="text-cream/70 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </section>
  );
};

export default PageHero;
