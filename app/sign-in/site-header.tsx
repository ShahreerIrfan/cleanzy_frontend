"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

function PhoneIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function MailIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function MapPinIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function HomeIcon({ className = "w-[18px] h-[18px]" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function GridIcon({ className = "w-[18px] h-[18px]" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  );
}

function ChevronDownIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function UsersIcon({ className = "w-[18px] h-[18px]" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function InfoIcon({ className = "w-[18px] h-[18px]" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

function CalendarIcon({ className = "w-[17px] h-[17px]" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  );
}

function UserCircleIcon({ className = "w-[17px] h-[17px]" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="10" r="3" />
      <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
    </svg>
  );
}

function HamburgerIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="4" x2="20" y1="6" y2="6" />
      <line x1="4" x2="20" y1="12" y2="12" />
      <line x1="4" x2="20" y1="18" y2="18" />
    </svg>
  );
}

function CloseIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

const navItems = [
  { label: "Home", href: "/", icon: HomeIcon, disabled: false, hasDropdown: false },
  { label: "Services", href: "/services", icon: GridIcon, disabled: false, hasDropdown: true },
  { label: "Become a cleaner", href: "/become-a-cleaner", icon: UsersIcon, disabled: false, hasDropdown: false },
  { label: "About Us", href: "#about", icon: InfoIcon, disabled: true, hasDropdown: false },
  { label: "Contact", href: "#contact", icon: MailIcon, disabled: true, hasDropdown: false },
];

export default function SiteHeader({ isHome = false }: { isHome?: boolean }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  const isActive = (href: string) => {
    if (href === "/") return isHome || pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <header className="w-full sticky top-0 z-40">
      {/* Top Green-to-Teal Utility Bar */}
      <div
        className="w-full text-white text-[13px] font-medium"
        style={{
          background: "linear-gradient(90deg, #3cb138 0%, #249e4d 45%, #0c7e6c 100%)",
        }}
      >
        <div className="w-full max-w-[1660px] mx-auto px-4 sm:px-6 lg:px-[clamp(24px,4vw,64px)] h-9 flex items-center justify-between gap-4">
          {/* Left Contact Info */}
          <div className="flex items-center gap-3 sm:gap-4 overflow-hidden">
            <a
              href="tel:+14165550199"
              className="flex items-center gap-1.5 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <PhoneIcon className="w-3.5 h-3.5 shrink-0 opacity-90" />
              <span>+1 (416) 555-0199</span>
            </a>

            <span className="hidden sm:inline-block h-3.5 w-px bg-white/30" aria-hidden="true" />

            <a
              href="mailto:hello@cleenzy.ca"
              className="hidden sm:flex items-center gap-1.5 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <MailIcon className="w-3.5 h-3.5 shrink-0 opacity-90" />
              <span>hello@cleenzy.ca</span>
            </a>

            <span className="hidden md:inline-block h-3.5 w-px bg-white/30" aria-hidden="true" />

            <span className="hidden md:flex items-center gap-1.5 whitespace-nowrap opacity-95">
              <MapPinIcon className="w-3.5 h-3.5 shrink-0 opacity-90" />
              <span>Toronto, ON, Canada</span>
            </span>
          </div>

          {/* Right Social Links */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-white/95">Follow Us:</span>
            <span className="hidden sm:inline-block h-3.5 w-px bg-white/30" aria-hidden="true" />
            <div className="flex items-center gap-2.5">
              {/* Facebook */}
              <a href="#facebook" aria-label="Facebook" className="hover:opacity-80 transition-opacity">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.129 22 16.99 22 12c0-5.523-4.477-10-10-10z" />
                </svg>
              </a>
              {/* Instagram */}
              <a href="#instagram" aria-label="Instagram" className="hover:opacity-80 transition-opacity">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              {/* YouTube */}
              <a href="#youtube" aria-label="YouTube" className="hover:opacity-80 transition-opacity">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21.582 6.186a2.506 2.506 0 0 0-1.768-1.768C18.254 4 12 4 12 4s-6.254 0-7.814.418A2.506 2.506 0 0 0 2.418 6.186C2 7.746 2 12 2 12s0 4.254.418 5.814a2.506 2.506 0 0 0 1.768 1.768C5.746 20 12 20 12 20s6.254 0 7.814-.418a2.506 2.506 0 0 0 1.768-1.768C22 16.254 22 12 22 12s0-4.254-.418-5.814zM10 15.464V8.536L16 12l-6 3.464z" />
                </svg>
              </a>
              {/* LinkedIn */}
              <a href="#linkedin" aria-label="LinkedIn" className="hover:opacity-80 transition-opacity">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              {/* TikTok */}
              <a href="#tiktok" aria-label="TikTok" className="hover:opacity-80 transition-opacity">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.74a4.85 4.85 0 0 1-1.01-.05z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div
        className="w-full border-b border-emerald-900/10 shadow-[0_2px_12px_rgba(0,0,0,0.04)]"
        style={{
          background: "linear-gradient(90deg, #ffffff 0%, #f6fcf8 60%, #effaf3 100%)",
        }}
      >
        <div className="w-full max-w-[1660px] mx-auto px-4 sm:px-6 lg:px-[clamp(24px,4vw,64px)] h-[76px] flex items-center justify-between gap-4">
          {/* Left: Hamburger (Mobile) + Active Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
            >
              <HamburgerIcon className="w-6 h-6" />
            </button>

            <Link href="/" className="flex items-center shrink-0" aria-label="Cleenzy home">
              <Image
                src="/cleenzy/logo.png"
                alt="Cleenzy"
                width={273}
                height={182}
                sizes="180px"
                priority
                className="h-12 sm:h-[60px] w-auto object-contain"
              />
            </Link>

            <span className="hidden lg:inline-block h-8 w-px bg-slate-200/80 ml-4" aria-hidden="true" />
          </div>

          {/* Center: Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 xl:gap-9" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = !item.disabled && isActive(item.href);

              if (item.disabled) {
                return (
                  <span
                    key={item.label}
                    aria-disabled="true"
                    className="relative flex items-center gap-2 py-2 text-[15px] font-medium text-slate-700 cursor-default select-none"
                  >
                    <Icon className="w-[18px] h-[18px] text-slate-600" />
                    <span>{item.label}</span>
                  </span>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-2 py-2 text-[15px] font-medium transition-colors ${
                    active
                      ? "text-[#1f8f3b] font-semibold"
                      : "text-slate-800 hover:text-[#1f8f3b]"
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] ${active ? "text-[#1f8f3b]" : "text-slate-600"}`} />
                  <span>{item.label}</span>
                  {item.hasDropdown && <ChevronDownIcon className="w-3.5 h-3.5 text-slate-500 ml-0.5" />}
                  {active && (
                    <span
                      className="absolute left-0 right-0 -bottom-1 h-[2.5px] rounded-full bg-[#1f8f3b]"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Action Buttons */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden lg:inline-block h-8 w-px bg-slate-200/80 mr-2" aria-hidden="true" />

            <Link
              href="/workspace/customer"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-[1.5px] border-[#25963f] bg-white text-[#1f8f3b] text-[14px] font-semibold hover:bg-emerald-50 transition-colors whitespace-nowrap"
            >
              <CalendarIcon className="w-[17px] h-[17px]" />
              <span>Book a Service</span>
            </Link>

            <Link
              href="/sign-in"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#22963e] text-white text-[14px] font-semibold hover:bg-[#1b7f33] transition-colors shadow-sm whitespace-nowrap"
            >
              <UserCircleIcon className="w-[17px] h-[17px]" />
              <span>Sign In</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Left Side Menu Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px] transition-opacity"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Left Drawer Panel */}
          <aside className="fixed inset-y-0 left-0 w-[290px] max-w-[85vw] bg-white shadow-2xl flex flex-col justify-between overflow-y-auto">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between px-5 h-[72px] border-b border-slate-100">
                <Link href="/" onClick={() => setDrawerOpen(false)} aria-label="Cleenzy home">
                  <Image
                    src="/cleenzy/logo.png"
                    alt="Cleenzy"
                    width={273}
                    height={182}
                    sizes="130px"
                    className="h-10 w-auto object-contain"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Nav Links */}
              <nav className="px-3 py-4 flex flex-col gap-1" aria-label="Mobile menu">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = !item.disabled && isActive(item.href);

                  if (item.disabled) {
                    return (
                      <span
                        key={item.label}
                        aria-disabled="true"
                        className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-[15px] font-medium text-slate-500 cursor-default"
                      >
                        <Icon className="w-[18px] h-[18px] text-slate-400" />
                        <span>{item.label}</span>
                      </span>
                    );
                  }

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-[15px] font-medium transition-colors ${
                        active
                          ? "bg-emerald-50 text-[#1f8f3b] font-semibold"
                          : "text-slate-700 hover:bg-slate-50 hover:text-[#1f8f3b]"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className={`w-[18px] h-[18px] ${active ? "text-[#1f8f3b]" : "text-slate-500"}`} />
                        <span>{item.label}</span>
                      </span>
                      {item.hasDropdown && <ChevronDownIcon className="w-4 h-4 text-slate-400" />}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Drawer Footer Actions & Contact */}
            <div className="p-4 border-t border-slate-100 space-y-3 bg-slate-50/70">
              <Link
                href="/workspace/customer"
                onClick={() => setDrawerOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-[1.5px] border-[#25963f] bg-white text-[#1f8f3b] text-[14px] font-semibold hover:bg-emerald-50 transition-colors"
              >
                <CalendarIcon className="w-[17px] h-[17px]" />
                <span>Book a Service</span>
              </Link>

              <Link
                href="/sign-in"
                onClick={() => setDrawerOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#22963e] text-white text-[14px] font-semibold hover:bg-[#1b7f33] transition-colors"
              >
                <UserCircleIcon className="w-[17px] h-[17px]" />
                <span>Sign In</span>
              </Link>

              <div className="pt-2 text-xs text-slate-500 space-y-1.5">
                <a href="tel:+14165550199" className="flex items-center gap-2 hover:text-slate-800">
                  <PhoneIcon className="w-3.5 h-3.5 text-[#1f8f3b]" />
                  <span>+1 (416) 555-0199</span>
                </a>
                <a href="mailto:hello@cleenzy.ca" className="flex items-center gap-2 hover:text-slate-800">
                  <MailIcon className="w-3.5 h-3.5 text-[#1f8f3b]" />
                  <span>hello@cleenzy.ca</span>
                </a>
              </div>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
