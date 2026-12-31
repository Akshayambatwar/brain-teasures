"use client";

export default function WhatsAppButton() {
  const phoneNumber = "919119532127";
  const message = encodeURIComponent(
    "Hi! I'm interested in Brain Teasers books. Can you help me?"
  );
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Brain Teasers on WhatsApp"
      className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-whatsapp text-on-whatsapp shadow-lg hover:opacity-95 transition-opacity duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
    >
      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
        chat
      </span>
      <span className="font-label text-label-lg hidden sm:inline">
        WhatsApp Help
      </span>
    </a>
  );
}
