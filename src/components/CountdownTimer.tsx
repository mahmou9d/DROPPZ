import { useEffect, useState } from "react";

const targetDate = new Date(Date.now() + 1000 * 60 * 60 * 47 + 1000 * 60 * 23);

function getRemaining() {
  const diff = Math.max(0, targetDate.getTime() - Date.now());
  return {
    h: Math.floor(diff / 1000 / 60 / 60),
    m: Math.floor((diff / 1000 / 60) % 60),
    s: Math.floor((diff / 1000) % 60),
  };
}

const Cell = ({ value, label }: { value: number; label: string }) => (
  <div className="flex flex-col items-center">
    <div className="bg-ink text-cream font-display font-black text-2xl md:text-3xl tabular-nums w-14 md:w-16 h-14 md:h-16 rounded-xl flex items-center justify-center shadow-soft">
      {String(value).padStart(2, "0")}
    </div>
    <span className="text-[10px] mt-1.5 text-muted-foreground tracking-widest uppercase">{label}</span>
  </div>
);

const CountdownTimer = () => {
  const [t, setT] = useState(getRemaining());
  useEffect(() => {
    const id = setInterval(() => setT(getRemaining()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-3 md:gap-4">
      <Cell value={t.h} label="ساعة" />
      <span className="text-ink/40 font-display text-6xl pb-4">:</span>
      <Cell value={t.m} label="دقيقة" />
      <span className="text-ink/40 font-display text-6xl pb-4">:</span>
      <Cell value={t.s} label="ثانية" />
    </div>
  );
};

export default CountdownTimer;
