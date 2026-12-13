import Image from "next/image";
import Link from "next/link";

function CalendarIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  );
}

function ShieldCheckIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function SparklesIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    </svg>
  );
}

function ArrowRightIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

const steps = [
  {
    number: "01",
    title: "Choose Your Service & Schedule",
    description:
      "Select the cleaning package and optional add-ons that fit your home, then pick a convenient date and time.",
    icon: CalendarIcon,
  },
  {
    number: "02",
    title: "We Match a Vetted Cleaner",
    description:
      "A background-checked, insured Cleenzy professional arrives on time with eco-friendly, pet-safe supplies.",
    icon: ShieldCheckIcon,
  },
  {
    number: "03",
    title: "Enjoy a Spotless Home",
    description:
      "Relax while we follow our room-by-room checklist, backed by our 100% satisfaction guarantee.",
    icon: SparklesIcon,
  },
];

export default function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="bg-white border-t border-slate-200/70 py-16 sm:py-20 lg:py-24"
    >
      <div className="w-[min(calc(100%-8vw),1660px)] mx-auto px-[clamp(20px,3vw,52px)]">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <div className="inline-flex items-center justify-center gap-3 mb-3">
            <span className="h-[1px] w-8 bg-emerald-700/30" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#e6f7ea] text-[#15803d] text-xs font-bold tracking-[0.12em] uppercase">
              <SparklesIcon className="w-3.5 h-3.5" />
              <span>HOW IT WORKS</span>
            </span>
            <span className="h-[1px] w-8 bg-emerald-700/30" aria-hidden="true" />
          </div>

          <h2
            id="how-it-works-heading"
            className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-[#091a37] leading-tight"
          >
            Book a Clean in <span className="text-[#15803d]">3 Simple Steps</span>
          </h2>

          <p className="mt-3 text-base sm:text-lg text-slate-600">
            From instant online booking to a sparkling home, we make every step effortless.
          </p>
        </div>

        {/* 3-Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {steps.map((step) => {
            const StepIcon = step.icon;
            return (
              <div
                key={step.number}
                className="relative bg-[#f8fcfa] rounded-2xl border border-slate-200/80 p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="w-12 h-12 rounded-xl bg-[#e7f7eb] text-[#15803d] flex items-center justify-center">
                      <StepIcon className="w-6 h-6" />
                    </span>
                    <span className="text-3xl font-extrabold text-emerald-900/15 select-none">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#091a37] mb-2.5">
                    {step.title}
                  </h3>

                  <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Visual Banner */}
        <div className="mt-10 sm:mt-12 rounded-2xl border border-slate-200/80 bg-[#f8fcfa] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 relative aspect-[16/10] w-full bg-slate-100">
            <Image
              src="/cleenzy/sign-in-kitchen.webp"
              alt="Clean modern kitchen prepared by Cleenzy professionals"
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#15803d]">
              Ready when you are
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#091a37] leading-snug">
              Transparent pricing, flexible scheduling, and zero hassle.
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Manage your bookings, customize add-ons, and reschedule anytime—all from your Cleenzy account.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/workspace/customer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0e7a28] hover:bg-[#0a5e1e] text-white text-sm font-semibold shadow-sm transition-colors"
              >
                <span>Book a Service</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#091a37] text-sm font-semibold transition-colors"
              >
                <span>Explore Services</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
