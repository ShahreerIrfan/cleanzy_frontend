import Image from "next/image";
import Link from "next/link";
import { djangoRequest } from "./auth-session";
import { formatPrice, type Service } from "./dashboard/services/types";

function CheckCircleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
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

function LeafIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

function HeartIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

const trustItems = [
  { icon: CalendarIcon, title: "Flexible Scheduling", subtitle: "Book at your convenience" },
  { icon: ShieldCheckIcon, title: "Trusted Professionals", subtitle: "Background-checked & reliable" },
  { icon: LeafIcon, title: "Eco-Friendly Products", subtitle: "Safe for your family & pets" },
  { icon: HeartIcon, title: "Satisfaction Guaranteed", subtitle: "We're not happy until you are" },
];

type PublicService = Pick<Service, "id" | "name" | "slug" | "image_url" | "gallery" | "summary" | "base_price" | "is_active" | "checklist">;

function extractChecklistItems(checklist: PublicService["checklist"]): string[] {
  if (!Array.isArray(checklist)) return [];
  const items: string[] = [];
  for (const entry of checklist) {
    if (typeof entry === "string") {
      items.push(entry);
    } else if (entry && typeof entry === "object" && "items" in entry && Array.isArray(entry.items)) {
      for (const sub of entry.items) {
        if (typeof sub === "string" && sub.trim()) items.push(sub.trim());
      }
    }
  }
  return items.slice(0, 4);
}

export default async function ServicesSection() {
  let services: PublicService[] = [];
  let unavailable = false;

  try {
    const response = await djangoRequest("/api/services/", { revalidate: 60 });
    if (response.ok) {
      const data: PublicService[] = await response.json();
      services = data.filter((item) => item.is_active !== false).slice(0, 4);
    } else {
      unavailable = true;
    }
  } catch {
    unavailable = true;
  }

  return (
    <section
      aria-labelledby="explore-services-heading"
      className="bg-gradient-to-b from-[#eaf8ef] via-[#f3fbf6] to-[#ebf7f5] border-t border-emerald-200/60 py-16 sm:py-20 lg:py-24"
    >
      <div className="w-full max-w-[1660px] mx-auto px-4 sm:px-6 lg:px-[clamp(24px,4vw,64px)]">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 sm:mb-12">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-bold tracking-[0.12em] uppercase text-[#15803d] mb-2">
              Our Services
            </p>
            <h2
              id="explore-services-heading"
              className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-[#091a37] leading-tight"
            >
              Explore Our <span className="text-[#15803d]">Cleaning Services</span>
            </h2>
            <p className="mt-2.5 text-base sm:text-lg text-slate-600">
              Find the right cleaning service for your home, on your schedule.
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-2 self-start md:self-auto px-5 py-2.5 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-[#15803d] text-sm font-semibold transition-colors shadow-sm"
          >
            <span>View All Services</span>
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>

        {/* Dynamic Service Cards */}
        {unavailable ? (
          <p role="alert" className="text-center text-sm text-slate-600 py-8">
            The service catalog is temporarily unavailable.
          </p>
        ) : services.length === 0 ? (
          <p className="text-center text-sm text-slate-600 py-8">
            No services are currently listed.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => {
              const image = service.image_url || service.gallery?.[0]?.url;
              return (
                <article
                  key={service.id}
                  className="group bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_rgba(9,26,55,0.05)] hover:-translate-y-1 hover:border-emerald-300 hover:shadow-[0_14px_34px_rgba(21,128,61,0.12)] transition-all duration-300 overflow-hidden flex flex-col"
                >
                  {/* Card Top Cover Image (full image, no cropping) */}
                  <div className="relative aspect-[3/2] w-full overflow-hidden bg-slate-50">
                    {image ? (
                      <Image
                        src={image}
                        alt={service.name}
                        fill
                        unoptimized
                        referrerPolicy="no-referrer"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full bg-emerald-50" />
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="px-6 pt-5 pb-7 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-2.5 min-h-[3.25rem]">
                      <h3 className="text-lg font-bold text-[#091a37] leading-snug line-clamp-2">
                        {service.name}
                      </h3>
                      <span className="shrink-0 text-xs font-semibold text-[#15803d] bg-emerald-50 px-2.5 py-1 rounded-full">
                        From {formatPrice(service.base_price)}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed min-h-[2.75rem] line-clamp-2">
                      {service.summary || ""}
                    </p>

                    {(() => {
                      const items = extractChecklistItems(service.checklist);
                      if (items.length === 0) return null;
                      return (
                        <ul className="mt-5 pt-4 border-t border-slate-100 space-y-2.5 flex-1">
                          {items.map((item) => (
                            <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                              <CheckCircleIcon className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      );
                    })()}

                    <div className="mt-7 pt-1">
                      <Link
                        href={`/services/${service.slug}`}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors bg-[#0e7a28] hover:bg-[#0a5e1e] text-white shadow-sm"
                      >
                        <span>View Service</span>
                        <ArrowRightIcon className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom 4-Column Trust Strip */}
        <div className="mt-12 pt-8 border-t border-slate-200/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trustItems.map((item) => {
            const TrustIcon = item.icon;
            return (
              <div key={item.title} className="flex items-center gap-3.5">
                <span className="w-11 h-11 rounded-xl bg-[#e7f7eb] text-[#15803d] flex items-center justify-center shrink-0">
                  <TrustIcon className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#091a37]">{item.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
