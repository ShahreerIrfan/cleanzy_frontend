import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { djangoRequest } from "../auth-session";
import SiteHeader from "../sign-in/site-header";
import { formatPrice, type Service } from "../dashboard/services/types";

export const metadata: Metadata = {
  title: "Services | Cleenzy",
  description: "Explore professional home, condo, move-in/move-out, and commercial cleaning services from Cleenzy.",
};

function CheckCircleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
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

function SparklesIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    </svg>
  );
}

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

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#f8fcfa]">
      <SiteHeader />
      <main className="w-[min(calc(100%-8vw),1660px)] mx-auto px-[clamp(20px,3vw,52px)] py-10 sm:py-14">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center justify-center gap-3 mb-3">
            <span className="h-[1px] w-8 bg-emerald-700/30" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#e6f7ea] text-[#15803d] text-xs font-bold tracking-[0.12em] uppercase">
              <SparklesIcon className="w-3.5 h-3.5" />
              <span>ALL SERVICES</span>
            </span>
            <span className="h-[1px] w-8 bg-emerald-700/30" aria-hidden="true" />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-[#091a37] leading-tight">
            Explore Our <span className="text-[#15803d]">Cleaning Services</span>
          </h1>
          <p className="mt-3 text-base sm:text-lg text-slate-600">
            Browse all available cleaning packages tailored for your home, condo, or workspace.
          </p>
        </div>

        <Suspense fallback={<p role="status" className="text-center text-sm text-slate-600 py-12">Loading services…</p>}>
          <ServiceList />
        </Suspense>
      </main>
    </div>
  );
}

async function ServiceList() {
  let response: Response | undefined;
  try {
    response = await djangoRequest("/api/services/");
  } catch {
    /* Display a public catalog error below. */
  }
  if (!response?.ok) {
    return (
      <p role="alert" className="text-center text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 max-w-md mx-auto">
        The service catalog is temporarily unavailable.
      </p>
    );
  }

  const data: PublicService[] = await response.json();
  const services = data.filter((item) => item.is_active !== false);

  if (!services.length) {
    return <p className="text-center text-sm text-slate-600 py-12">No services are currently listed.</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {services.map((service) => {
        const image = service.image_url || service.gallery?.[0]?.url;
        const items = extractChecklistItems(service.checklist);
        return (
          <article
            key={service.id}
            className="group bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_rgba(9,26,55,0.05)] hover:shadow-[0_12px_32px_rgba(9,26,55,0.09)] transition-all duration-300 overflow-hidden flex flex-col"
          >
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
                <div className="w-full h-full flex items-center justify-center text-[#15803d]/40">
                  <SparklesIcon className="w-10 h-10" />
                </div>
              )}
            </div>

            <div className="px-6 pt-5 pb-7 flex-1 flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-2.5 min-h-[3.25rem]">
                <h2 className="text-lg font-bold text-[#091a37] leading-snug line-clamp-2">
                  {service.name}
                </h2>
                <span className="shrink-0 text-xs font-semibold text-[#15803d] bg-emerald-50 px-2.5 py-1 rounded-full">
                  From {formatPrice(service.base_price)}
                </span>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed min-h-[2.75rem] line-clamp-2">
                {service.summary || ""}
              </p>

              {items.length > 0 && (
                <ul className="mt-5 pt-4 border-t border-slate-100 space-y-2.5 flex-1">
                  {items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircleIcon className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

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
  );
}
