const WhatsAppIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
    <path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.447-.545-.516-1.146-1.29-1.46-1.963a.426.426 0 0 1-.073-.215c0-.33.99-.945.99-1.49 0-.143-.73-2.09-.832-2.335-.143-.372-.214-.487-.6-.487-.187 0-.36-.043-.53-.043-.302 0-.53.115-.746.315-.688.645-1.032 1.318-1.06 2.264v.114c-.015.99.472 1.977 1.017 2.78 1.23 1.82 2.506 3.41 4.554 4.34.616.287 2.035.888 2.722.888.817 0 2.15-.515 2.478-1.318.13-.302.158-.645.158-.97 0-.616-2.378-1.418-2.622-1.418zm-2.96 7.593c-1.747 0-3.48-.53-4.926-1.49L7.235 24.59l1.32-3.9a8.85 8.85 0 0 1-1.698-5.214c0-4.886 3.97-8.857 8.856-8.857S24.57 10.59 24.57 15.476s-3.97 8.857-8.856 8.857zm0-19.567c-5.91 0-10.71 4.8-10.71 10.71 0 1.815.448 3.595 1.302 5.18L4 27.815l5.62-1.736a10.66 10.66 0 0 0 5.10 1.302c5.91 0 10.71-4.8 10.71-10.71s-4.8-10.71-10.71-10.71z"/>
  </svg>
);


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
        <WhatsAppIcon className="w-7 h-7" />
      </span>
    </a>
  );
};

export default WhatsAppButton;
