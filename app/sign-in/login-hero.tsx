import SignInIcon from "./sign-in-icon";

const benefits = [
  { icon: "calendar", label: "Easy Booking" },
  { icon: "shield-check", label: "Trusted Professionals" },
  { icon: "leaf", label: "Eco-Friendly Cleaning" },
] as const;

export default function LoginHero() {
  return (
    <section className="login-hero" aria-labelledby="login-hero-title">
      <div className="login-service-badge"><SignInIcon name="sparkles" />Professional Cleaning Service</div>
      <h2 id="login-hero-title">A Cleaner Home,<br /><span>A Healthier You</span></h2>
      <SignInIcon name="heading-underline" className="login-heading-underline" width={240} height={16} />
      <p>Book, manage, and track your cleaning services — all in one place.</p>
      <ul className="login-benefits">
        {benefits.map(({ icon, label }) => (
          <li key={label}><span><SignInIcon name={icon} /></span>{label}</li>
        ))}
      </ul>
    </section>
  );
}
