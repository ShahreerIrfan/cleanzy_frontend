"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "../../dashboard/services/types";

type AddOnOption = {
  id: number;
  name: string;
  description: string;
  price: string;
  duration_minutes: number;
};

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

export default function BookingSummaryCard({
  slug,
  basePrice,
  durationMinutes,
  durationMaxMinutes,
  options,
}: {
  slug: string;
  basePrice: string;
  durationMinutes: number;
  durationMaxMinutes?: number | null;
  options: AddOnOption[];
}) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const toggleOption = (id: number) => {
    setSelectedIds(current =>
      current.includes(id) ? current.filter(item => item !== id) : [...current, id]
    );
  };

  const selectedOptions = options.filter(opt => selectedIds.includes(opt.id));
  const addOnTotal = selectedOptions.reduce((sum, opt) => sum + Number(opt.price || 0), 0);
  const addOnDuration = selectedOptions.reduce((sum, opt) => sum + (opt.duration_minutes || 0), 0);

  const totalPrice = (Number(basePrice || 0) + addOnTotal).toFixed(2);
  const minDur = durationMinutes + addOnDuration;
  const maxDur = durationMaxMinutes ? durationMaxMinutes + addOnDuration : null;
  const durationLabel = maxDur ? `${minDur}–${maxDur} min` : `${minDur} min`;

  const bookHref = selectedIds.length
    ? `/workspace/customer?service=${encodeURIComponent(slug)}&addons=${selectedIds.join(",")}`
    : `/workspace/customer?service=${encodeURIComponent(slug)}`;

  return (
    <aside className="lg:col-span-5 lg:sticky lg:top-28">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_8px_28px_rgba(9,26,55,0.06)] p-6 sm:p-7 space-y-6">
        <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {selectedIds.length > 0 ? "Estimated total" : "Starting at"}
            </p>
            <p className="text-3xl font-extrabold text-[#091a37] mt-1">
              {formatPrice(totalPrice)} <span className="text-sm font-semibold text-slate-500">CAD</span>
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs font-semibold text-slate-700">
            <ClockIcon className="w-4 h-4 text-[#15803d]" />
            <span>{durationLabel}</span>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#091a37] mb-3">
            Customize with Add-ons
          </h2>
          {options.length > 0 ? (
            <ul className="space-y-2.5">
              {options.map((option) => {
                const checked = selectedIds.includes(option.id);
                return (
                  <li key={option.id}>
                    <label
                      className={`flex items-center justify-between gap-3 p-3 rounded-xl border text-sm cursor-pointer transition-colors ${
                        checked
                          ? "bg-emerald-50/70 border-[#15803d]"
                          : "bg-slate-50/80 border-slate-200/60 hover:border-emerald-200"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleOption(option.id)}
                          className="w-4 h-4 accent-[#0e7a28] rounded"
                        />
                        <span className="font-medium text-slate-800">{option.name}</span>
                      </span>
                      <span className="font-semibold text-[#15803d] shrink-0">
                        +{formatPrice(option.price)}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-3 border border-slate-200/60">
              No optional add-ons are configured for this service.
            </p>
          )}
        </div>

        <Link
          href={bookHref}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0e7a28] hover:bg-[#0a5e1e] text-white text-base font-semibold shadow-sm transition-colors"
        >
          <span>Book This Service</span>
          <ArrowRightIcon className="w-4 h-4" />
        </Link>

        <p className="text-xs text-center text-slate-500">
          Vetted professionals · Eco-friendly supplies · Satisfaction guaranteed
        </p>
      </div>

      {/* Sticky Mobile Bottom Quick-Book Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 flex items-center justify-between gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div>
          <p className="text-lg font-extrabold text-[#091a37] leading-tight">
            {formatPrice(totalPrice)} <span className="text-xs font-semibold text-slate-500">CAD</span>
          </p>
          <p className="text-[11px] text-slate-500">{durationLabel}</p>
        </div>
        <Link
          href={bookHref}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0e7a28] hover:bg-[#0a5e1e] text-white text-sm font-semibold shadow-sm transition-colors shrink-0"
        >
          <span>Book Now</span>
          <ArrowRightIcon className="w-4 h-4" />
        </Link>
      </div>
    </aside>
  );
}
