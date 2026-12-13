"use client";

import { useState } from "react";

function ChevronDownIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

const faqs = [
  {
    question: "Do I need to provide my own cleaning supplies or equipment?",
    answer:
      "No. Every Cleenzy cleaner arrives fully equipped with eco-friendly, pet-safe cleaning products, microfiber cloths, and professional tools.",
  },
  {
    question: "Are your cleaners background-checked and insured?",
    answer:
      "Yes. All Cleenzy professionals undergo thorough background checks, identity verification, and are fully insured for your peace of mind.",
  },
  {
    question: "Can I reschedule or cancel my booking?",
    answer:
      "Yes, you can reschedule or cancel your booking anytime from your Cleenzy account with flexible notice and zero hidden fees.",
  },
  {
    question: "What if I'm not completely satisfied with the cleaning?",
    answer:
      "Your booking is backed by our 100% Satisfaction Guarantee. Let us know within 24 hours and we will return to re-clean any missed areas free of charge.",
  },
  {
    question: "Do I need to be home during the cleaning?",
    answer:
      "Not at all. Many of our clients provide entry instructions, a lockbox code, or concierge access so they can come home to a spotless space.",
  },
  {
    question: "How is pricing calculated and are there any hidden fees?",
    answer:
      "Pricing is transparent and shown upfront based on your selected service package and optional add-ons—there are never any surprise fees.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      aria-labelledby="faq-heading"
      className="bg-gradient-to-b from-[#f1f8fc] via-[#f6fbf8] to-[#eaf7ef] border-t border-emerald-200/50 py-16 sm:py-20 lg:py-24"
    >
      <div className="w-full max-w-[1660px] mx-auto px-4 sm:px-6 lg:px-[clamp(24px,4vw,64px)]">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs sm:text-sm font-bold tracking-[0.12em] uppercase text-[#15803d] mb-2">
            FAQ
          </p>

          <h2
            id="faq-heading"
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#091a37] leading-tight"
          >
            Frequently Asked <span className="text-[#15803d]">Questions</span>
          </h2>

          <p className="mt-3 text-base sm:text-lg text-slate-600">
            Everything you need to know about booking with Cleenzy.
          </p>
        </div>

        {/* 2-Column Interactive Accordion Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5 items-start">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.question}
                className={`rounded-2xl border transition-all duration-300 ${
                  isOpen
                    ? "bg-[#f8fcfa] border-emerald-300 shadow-[0_8px_24px_rgba(21,128,61,0.08)]"
                    : "bg-white border-slate-200/80 hover:border-emerald-200 hover:shadow-sm"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left"
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 transition-colors duration-300 ${
                        isOpen
                          ? "bg-[#0e7a28] text-white"
                          : "bg-emerald-50 text-[#15803d]"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-[#091a37]">
                      {faq.question}
                    </span>
                  </span>
                  <ChevronDownIcon
                    className={`w-5 h-5 text-[#15803d] shrink-0 transition-transform duration-300 ease-out ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 sm:px-6 pb-5 pl-[3.75rem] sm:pl-[4rem] text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
