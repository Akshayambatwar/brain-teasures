"use client";

import { useState } from "react";

const faqs = [
  {
    question: "Why are your books spirally binded?",
    answer:
      "Our founder, Nilshree, is a mother to a 10-year-old. Because of overuse, regular glued books lose pages easily. Spiral binding keeps pages intact, lets the book lie completely flat, and makes turning pages effortless for kids.",
  },
  {
    question: "Why haven’t you provided answers at the end?",
    answer:
      "Without an answer key at the back, children resist the urge to peek and instead build patience, curiosity, and real problem-solving confidence.",
  },
  {
    question: "Why does Brain Teasers not have an index?",
    answer:
      "We deliberately avoided an index so children enjoy the element of surprise on every page and learn to approach new challenges with an open mind.",
  },
  {
    question: "Do you accept bulk or corporate orders?",
    answer:
      "Yes! Online orders allow up to 5 copies per order. For schools, birthday hampers, or corporate gifting (6+ copies), contact us directly at +91 9119532127 or brainteasers4all@gmail.com.",
  },
  {
    question: "How long does shipping take?",
    answer:
      "We ship PAN India within 24–48 hours of order confirmation. Delivery typically takes 4–6 business days depending on your pincode.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faq"
      className="bg-light-surface-container-low border-t border-light-outline-variant py-section"
    >
      <div className="max-w-3xl mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-xl">
        <div className="text-center flex flex-col gap-2">
          <h2 className="font-headline text-headline-lg text-light-on-surface">
            Frequently Asked Questions
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Find answers to common questions about our books, binding, and
            hampers.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="w-full text-left flex items-center justify-between gap-4 px-5 py-4 cursor-pointer hover:bg-light-surface-container-low transition-colors duration-state-change"
                >
                  <span className="font-title text-title-md text-light-on-surface">
                    {faq.question}
                  </span>
                  <span
                    className={`material-symbols-outlined text-[20px] text-light-on-surface-variant shrink-0 transition-transform duration-surface-enter ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-2 border-t border-light-outline-variant/50">
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
