import Image from "next/image";
import Link from "next/link";

function ArrowRightIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function CheckIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

const steps = [
  {
    number: "01",
    title: "Pick your service & schedule",
    description:
      "Choose the cleaning package and add-ons that fit your space, then lock in a date and time that works for you.",
  },
  {
    number: "02",
    title: "A vetted pro arrives on time",
    description:
      "We match you with a background-checked, insured Cleenzy cleaner who brings eco-friendly, pet-safe supplies.",
  },
  {
    number: "03",
    title: "Walk into a spotless home",
    description:
      "Every room is completed against our quality checklist—backed by our 100% satisfaction guarantee.",
  },
];

export default function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="bg-gradient-to-br from-[#fdfcf5] via-[#f5fbf7] to-[#eaf6f3] border-t border-emerald-200/50 py-16 sm:py-20 lg:py-24"
    >
      <div className="w-full max-w-[1660px] mx-auto px-4 sm:px-6 lg:px-[clamp(24px,4vw,64px)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Heading + Connected Vertical Steps */}
          <div className="lg:col-span-6 space-y-8">
            <div>
              <p className="text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-[#15803d] mb-2.5">
                How It Works
              </p>
              <h2
                id="how-it-works-heading"
                className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-[#091a37] leading-tight"
              >
                A cleaner home in{" "}
                <span className="text-[#15803d]">three simple steps</span>
              </h2>
              <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
                No phone tag or surprise fees. Book online in under a minute and let our team handle the rest.
              </p>
            </div>

            {/* Connected Vertical Step Timeline */}
            <ol className="relative space-y-7 before:absolute before:left-5 before:top-3 before:bottom-3 before:w-px before:bg-emerald-200">
              {steps.map((step) => (
                <li key={step.number} className="relative pl-14">
                  <span className="absolute left-0 top-0.5 w-10 h-10 rounded-full bg-[#e7f7eb] border-2 border-white shadow-sm text-[#15803d] text-sm font-extrabold flex items-center justify-center">
                    {step.number}
                  </span>
                  <h3 className="text-lg font-bold text-[#091a37]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                href="/workspace/customer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0e7a28] hover:bg-[#0a5e1e] text-white text-sm sm:text-base font-semibold shadow-sm transition-colors"
              >
                <span>Book Your Clean</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#091a37] text-sm sm:text-base font-semibold transition-colors"
              >
                <span>View Pricing &amp; Services</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Editorial Photo + Floating Trust Card */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden border border-slate-200/80 shadow-[0_16px_44px_rgba(9,26,55,0.08)] bg-slate-100 aspect-[4/3]">
              <Image
                src="/cleenzy/sign-in-kitchen.webp"
                alt="Spotless modern kitchen cleaned by Cleenzy professionals"
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />

              {/* Subtle Floating Guarantee Card */}
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-xs bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-slate-200/70 flex items-center gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#0e7a28] text-white flex items-center justify-center shrink-0">
                  <CheckIcon className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#091a37]">100% Satisfaction Guarantee</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Trusted by Toronto homeowners &amp; renters
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
