import Image from "next/image";
import Link from "next/link";
import SignInIcon from "./sign-in-icon";

const upcomingPages = ["About Us", "Contact"];

function HeaderLinks() {
  return (
    <ul className="site-header-links">
      <li><Link href="/">Home</Link></li>
      <li><Link href="/services">Services</Link></li>
      <li><Link href="/become-a-cleaner">Become a cleaner</Link></li>
      {upcomingPages.map(label => <li key={label}><span aria-disabled="true">{label}</span></li>)}
    </ul>
  );
}

export default function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="site-header-brand" aria-label="Cleenzy home">
        <Image src="/cleenzy/logo.png" alt="Cleenzy" width={273} height={182} sizes="180px" preload />
      </Link>
      <nav className="site-header-nav" aria-label="Main navigation"><HeaderLinks /></nav>
      <div className="site-header-actions">
        <span className="site-book-action" aria-disabled="true">Book a Service</span>
        <Link className="site-sign-in-action" href="/#sign-in-title"><SignInIcon name="user" />Sign In</Link>
        <details className="site-mobile-menu">
          <summary aria-label="Menu"><SignInIcon name="menu" /></summary>
          <nav aria-label="Mobile navigation"><HeaderLinks /></nav>
        </details>
      </div>
    </header>
  );
}
