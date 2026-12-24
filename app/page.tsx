import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SignInIcon from "./sign-in/sign-in-icon";
import SiteHeader from "./sign-in/site-header";
import ServicesSection from "./services-section";
import HowItWorksSection from "./how-it-works-section";
import ReviewsSection from "./reviews-section";
import FaqSection from "./faq-section";
import SiteFooter from "./site-footer";
import "./sign-in/sign-in.css";
import "./home.css";

export const metadata: Metadata = {
  title: "Cleenzy | Professional Home Cleaning",
  description: "Book professional cleaning for your home, on your schedule.",
};

const benefits = [
  { icon: "calendar", label: "Easy Booking" },
  { icon: "shield-check", label: "Trusted Professionals" },
  { icon: "leaf", label: "Eco-Friendly Cleaning" },
] as const;

export default function Home() {
  return (
    <div className="home-page">
      <SiteHeader isHome />
      <main className="home-hero">
        <div className="home-hero-photo">
          <Image
            src="/cleenzy/home-cleaning-hero-lossless.webp"
            alt="Team of cleaning professionals cleaning a sunlit modern home"
            fill
            unoptimized
            preload
            className="hidden md:block"
          />
          <Image
            src="/cleenzy/home-cleaning-hero-mobile.jpg"
            alt="Team of cleaning professionals cleaning a sunlit modern home"
            fill
            unoptimized
            preload
            className="md:hidden"
          />
        </div>
        <div className="home-hero-inner">
          <div className="home-hero-content">
            <h1>
              <span>A Cleaner Home,</span>
              <span>A Healthier You</span>
            </h1>
            <p>Book professional cleaning for your home, on your schedule.</p>
            <div className="home-hero-actions">
              <Link href="/workspace/customer">Book a Service</Link>
              <Link href="/services">Explore Services</Link>
            </div>
            <ul className="home-hero-benefits">
              {benefits.map(({ icon, label }) => (
                <li key={icon}>
                  <span><SignInIcon name={icon} /></span>
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
      <Suspense fallback={null}>
        <ServicesSection />
      </Suspense>
      <HowItWorksSection />
      <ReviewsSection />
      <FaqSection />
      <SiteFooter />
    </div>
  );
}
