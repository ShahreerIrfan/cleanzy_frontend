function StarIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

const reviews = [
  {
    name: "Sarah Jenkins",
    location: "Downtown Toronto",
    service: "Deep Cleaning",
    quote:
      "The team arrived right on time and left our kitchen and bathrooms looking brand new. Booking online took less than two minutes.",
  },
  {
    name: "Marcus Chen",
    location: "North York",
    service: "Regular Home Cleaning",
    quote:
      "Consistent quality every single bi-weekly visit. I love that they use eco-friendly products that are completely safe around our dog.",
  },
  {
    name: "Priya Patel",
    location: "Etobicoke",
    service: "Move-In & Move-Out",
    quote:
      "Booked a move-out clean for our condo and got our full deposit back without a single issue. Worth every dollar.",
  },
];

export default function ReviewsSection() {
  return (
    <section
      aria-labelledby="customer-reviews-heading"
      className="bg-gradient-to-b from-[#e8f6ee] via-[#f1faf5] to-[#e7f4f8] border-t border-emerald-200/60 py-16 sm:py-20 lg:py-24"
    >
      <div className="w-full max-w-[1660px] mx-auto px-4 sm:px-6 lg:px-[clamp(24px,4vw,64px)]">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 sm:mb-12">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-bold tracking-[0.12em] uppercase text-[#15803d] mb-2">
              Customer Reviews
            </p>
            <h2
              id="customer-reviews-heading"
              className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-[#091a37] leading-tight"
            >
              Trusted by <span className="text-[#15803d]">Toronto Homeowners</span>
            </h2>
          </div>

          <div className="inline-flex items-center gap-2.5 self-start md:self-auto px-4 py-2.5 rounded-xl bg-white border border-emerald-200 shadow-sm">
            <div className="flex items-center gap-0.5 text-amber-400">
              {Array.from({ length: 5 }).map((_, idx) => (
                <StarIcon key={idx} className="w-4 h-4" />
              ))}
            </div>
            <span className="text-sm font-bold text-[#091a37]">4.9 / 5</span>
            <span className="text-xs text-slate-500">(2,400+ cleans)</span>
          </div>
        </div>

        {/* 3-Column Review Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {reviews.map((review) => (
            <article
              key={review.name}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_rgba(9,26,55,0.04)] p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-4" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <StarIcon key={idx} className="w-4 h-4" />
                  ))}
                </div>

                <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-[#e7f7eb] text-[#15803d] text-xs font-bold flex items-center justify-center shrink-0">
                    {review.name.split(" ").map(n => n[0]).join("")}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#091a37]">{review.name}</p>
                    <p className="text-xs text-slate-500">{review.location}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#15803d] bg-emerald-50 px-2.5 py-1 rounded-full shrink-0">
                  {review.service}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
