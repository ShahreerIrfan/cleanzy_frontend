import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { djangoRequest } from "../../auth-session";
import SiteHeader from "../../sign-in/site-header";
import ServiceGallery from "../service-gallery";
import BookingSummaryCard from "./booking-summary-card";
import { type Category, type Service } from "../../dashboard/services/types";
import "../public-services.css";

type PublicService = Omit<Service, "category" | "options"> & {
  category: Category | null;
  options: { id: number; name: string; description: string; price: string; duration_minutes: number }[];
};

function CheckCircleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function ClockIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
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

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(slug)) return { title: "Service | Cleenzy" };
  try {
    const response = await djangoRequest(`/api/services/${slug}/`);
    if (response.ok) {
      const service: Pick<PublicService, "name" | "summary"> = await response.json();
      return {
        title: `${service.name} | Cleenzy`,
        description: service.summary || `${service.name} by Cleenzy.`,
      };
    }
  } catch {
    /* Fallback to generic service title */
  }
  return { title: "Service | Cleenzy" };
}

export default function ServicePage({ params }: PageProps<"/services/[slug]">) {
  return (
    <div className="min-h-screen bg-[#f8fcfa]">
      <Suspense fallback={null}>
        <SiteHeader />
      </Suspense>
      <main className="w-full max-w-[1660px] mx-auto px-3 sm:px-6 lg:px-[clamp(24px,4vw,64px)] pt-5 pb-24 sm:py-12">
        <Suspense fallback={<p role="status" className="text-sm text-slate-600 py-12">Loading service…</p>}>
          <ServiceContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function ServiceContent({ params }: Pick<PageProps<"/services/[slug]">, "params">) {
  const { slug } = await params;
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(slug)) notFound();

  let response: Response | undefined;
  try {
    response = await djangoRequest(`/api/services/${slug}/`);
  } catch {
    /* Display a public catalog error below. */
  }

  if (response?.status === 404) notFound();
  if (!response?.ok) {
    return (
      <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
        This service is temporarily unavailable.
      </p>
    );
  }

  const service: PublicService = await response.json();
  const checklistItems = (service.checklist ?? []).flatMap(section => section.items ?? []);
  const durationLabel = service.duration_max_minutes
    ? `${service.duration_minutes}–${service.duration_max_minutes} min`
    : `${service.duration_minutes} min`;

  return (
    <>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link href="/" className="hover:text-[#15803d] transition-colors">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/services" className="hover:text-[#15803d] transition-colors">Services</Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#091a37] font-medium truncate">{service.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Column: Gallery, Overview, Description, Checklist */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-4 shadow-sm">
            <ServiceGallery cover={service.image_url} gallery={service.gallery} title={service.name} />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-4">
            {service.category && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-[#15803d] text-xs font-bold tracking-wide uppercase">
                {service.category.name}
              </span>
            )}

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#091a37]">
              {service.name}
            </h1>

            {service.summary && (
              <p className="text-base sm:text-lg text-slate-700 font-medium leading-relaxed">
                {service.summary}
              </p>
            )}

            {service.description && (
              <div
                className="text-sm sm:text-base text-slate-600 leading-relaxed pt-3 border-t border-slate-100 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#091a37] [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-[#091a37] [&_h3]:mt-3 [&_h3]:mb-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1 [&_ol]:my-2 [&_p]:mb-2.5"
                dangerouslySetInnerHTML={{ __html: service.description }}
              />
            )}
          </div>

          {checklistItems.length > 0 && (
            <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-[#091a37] mb-4">What&apos;s Included</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {checklistItems.map((task, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircleIcon className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" />
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Right Column: Interactive Booking Summary & Add-ons Card */}
        <BookingSummaryCard
          slug={service.slug}
          basePrice={service.base_price}
          durationMinutes={service.duration_minutes}
          durationMaxMinutes={service.duration_max_minutes}
          options={service.options}
        />
      </div>
    </>
  );
}
