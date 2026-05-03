import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "201000000000"; // غيّر الرقم لرقمك
const MESSAGE = "السلام عليكم، عايز أستفسر عن منتج 👋";

const WhatsAppButton = () => {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(MESSAGE)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل عبر واتساب"
      className="fixed bottom-5 right-5 z-[60] group"
    >
      <span className="absolute inset-0 rounded-full bg-[#25D366]/40 animate-ping" />
      <span className="relative flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] text-white shadow-elegant ring-4 ring-white/40 transition-transform duration-200 group-hover:scale-110 group-active:scale-95">
        <MessageCircle className="w-7 h-7" fill="currentColor" strokeWidth={0} />
      </span>
    </a>
  );
};

export default WhatsAppButton;
