import Image from "next/image";
import Link from "next/link";

function PhoneIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function MailIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function MapPinIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function GridIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  );
}

function BuildingIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
      <path d="M9 22v-4h6v4" />
      <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
    </svg>
  );
}

function PaymentIcons() {
  return (
    <div className="flex items-center gap-2">
      <span className="text-emerald-100/80 mr-1">We accept:</span>
      {/* Visa */}
      <span className="inline-flex items-center justify-center bg-white rounded-md px-2 py-1 shadow-sm" aria-label="Visa">
        <svg className="h-4 w-auto" viewBox="0 0 48 16" fill="none" aria-hidden="true">
          <path d="M19.5 1.5L16.3 14.5H13.1L16.3 1.5H19.5ZM33.2 9.9L34.9 5.3L35.9 9.9H33.2ZM36.8 14.5H39.8L37.2 1.5H34.4C33.8 1.5 33.2 1.9 33 2.5L28.1 14.5H31.4L32.1 12.6H36.2L36.8 14.5ZM28.3 10.2C28.3 6.8 23.6 6.6 23.6 5.1C23.6 4.6 24.1 4.1 25.1 4C25.6 3.9 27 3.9 28.5 4.6L29.1 1.9C28.3 1.6 27.2 1.3 25.9 1.3C22.7 1.3 20.4 3 20.4 5.4C20.4 7.2 22 8.2 23.2 8.8C24.5 9.4 24.9 9.8 24.9 10.4C24.9 11.2 23.9 11.6 23 11.6C21.4 11.6 20.5 11.2 19.8 10.8L19.2 13.6C20 14 21.4 14.3 22.8 14.3C26.2 14.4 28.3 12.7 28.3 10.2ZM13.5 1.5L8.4 14.5H5L2.5 4.2C2.3 3.5 2.1 3.3 1.6 3C0.8 2.6 -0.5 2.2 -0.5 2.2L-0.4 1.5H5.1C5.8 1.5 6.4 2 6.6 2.8L8 10.2L11.4 1.5H13.5Z" fill="#1A1F71" />
        </svg>
      </span>
      {/* Mastercard */}
      <span className="inline-flex items-center justify-center bg-white rounded-md px-2 py-1 shadow-sm" aria-label="Mastercard">
        <svg className="h-4 w-auto" viewBox="0 0 32 20" fill="none" aria-hidden="true">
          <circle cx="11" cy="10" r="8" fill="#EB001B" />
          <circle cx="21" cy="10" r="8" fill="#F79E1B" fillOpacity="0.9" />
        </svg>
      </span>
      {/* Amex */}
      <span className="inline-flex items-center justify-center bg-[#006FCF] rounded-md px-2 py-1 shadow-sm" aria-label="American Express">
        <svg className="h-4 w-auto" viewBox="0 0 36 14" fill="none" aria-hidden="true">
          <text x="2" y="10.5" fill="#FFFFFF" fontSize="9" fontWeight="800" fontFamily="system-ui, sans-serif">AMEX</text>
        </svg>
      </span>
      {/* Interac */}
      <span className="inline-flex items-center justify-center bg-[#FFCC00] rounded-md px-2 py-1 shadow-sm" aria-label="Interac">
        <svg className="h-4 w-auto" viewBox="0 0 42 14" fill="none" aria-hidden="true">
          <text x="2" y="10.5" fill="#111111" fontSize="8.5" fontWeight="800" fontFamily="system-ui, sans-serif">Interac</text>
        </svg>
      </span>
    </div>
  );
}

export default function SiteFooter() {
  return (
    <footer
      className="text-emerald-50/90 border-t border-emerald-700/40"
      style={{
        background: "linear-gradient(135deg, #0b5d2b 0%, #094a3a 55%, #073634 100%)",
      }}
    >
      <div className="w-full max-w-[1660px] mx-auto px-4 sm:px-6 lg:px-[clamp(24px,4vw,64px)] py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center bg-white rounded-xl px-3.5 py-2 shadow-sm" aria-label="Cleenzy home">
              <Image
                src="/cleenzy/logo.png"
                alt="Cleenzy"
                width={273}
                height={182}
                sizes="140px"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-emerald-100/80 leading-relaxed max-w-xs">
              Professional, eco-friendly home and commercial cleaning services across Toronto, ON—booked online in minutes.
            </p>
          </div>

          {/* Services Links */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
              <GridIcon className="w-4 h-4 text-emerald-300" />
              <span>Services</span>
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/services" className="hover:text-white transition-colors">All Cleaning Services</Link></li>
              <li><Link href="/services/regular-home-cleaning" className="hover:text-white transition-colors">Regular Home Cleaning</Link></li>
              <li><Link href="/services/deep-cleaning" className="hover:text-white transition-colors">Deep Cleaning</Link></li>
              <li><Link href="/services/move-in-out-cleaning" className="hover:text-white transition-colors">Move-In &amp; Move-Out</Link></li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
              <BuildingIcon className="w-4 h-4 text-emerald-300" />
              <span>Company</span>
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/become-a-cleaner" className="hover:text-white transition-colors">Become a Cleaner</Link></li>
              <li><Link href="/workspace/customer" className="hover:text-white transition-colors">Book a Service</Link></li>
              <li><Link href="/sign-in" className="hover:text-white transition-colors">Sign In</Link></li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
              <PhoneIcon className="w-4 h-4 text-emerald-300" />
              <span>Contact</span>
            </h3>
            <ul className="space-y-2.5 text-sm text-emerald-100/85">
              <li>
                <a href="tel:+14165550199" className="inline-flex items-center gap-2 hover:text-white transition-colors">
                  <PhoneIcon className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>+1 (416) 555-0199</span>
                </a>
              </li>
              <li>
                <a href="mailto:hello@cleenzy.ca" className="inline-flex items-center gap-2 hover:text-white transition-colors">
                  <MailIcon className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>hello@cleenzy.ca</span>
                </a>
              </li>
              <li className="inline-flex items-center gap-2">
                <MapPinIcon className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Toronto, ON, Canada</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Payment Icons */}
        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col items-center justify-center text-center gap-3 text-xs text-emerald-100/75">
          <PaymentIcons />
          <p>&copy; {new Date().getFullYear()} Cleenzy. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
