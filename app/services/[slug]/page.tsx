import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { djangoRequest } from "../../auth-session";
import ServiceGallery from "../service-gallery";
import { formatPrice, type Category, type Service } from "../../dashboard/services/types";
import "../public-services.css";

type PublicService = Omit<Service, "category" | "options"> & {
  category: Category | null;
  options: { id: number; name: string; description: string; price: string; duration_minutes: number }[];
};

export default function ServicePage({ params }: PageProps<"/services/[slug]">) {
  return <main className="public-services">
    <Link href="/services">← All services</Link>
    <Suspense fallback={<p role="status">Loading service…</p>}><ServiceContent params={params} /></Suspense>
  </main>;
}

async function ServiceContent({ params }: Pick<PageProps<"/services/[slug]">, "params">) {
  const { slug } = await params;
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(slug)) notFound();
  let response: Response | undefined;
  try { response = await djangoRequest(`/api/services/${slug}/`); }
  catch { /* Display a public catalog error below. */ }
  if (response?.status === 404) notFound();
  if (!response?.ok) return <p role="alert">This service is temporarily unavailable.</p>;
  const service: PublicService = await response.json();
  return (
    <>
      {service.category && <p className="public-service-category">{service.category.name}</p>}
      <h1>{service.name}</h1>
      {service.summary && <p>{service.summary}</p>}
      <p><strong>From {formatPrice(service.base_price)}</strong> · {service.duration_minutes}
        {service.duration_max_minutes && service.duration_max_minutes !== service.duration_minutes ? `–${service.duration_max_minutes}` : ""} minutes</p>
      <ServiceGallery title={service.name} cover={service.image_url} gallery={service.gallery ?? []} />
      {service.description && service.description !== service.summary && <p>{service.description}</p>}
      {service.checklist.length > 0 && <section><h2>What’s included</h2>
        {service.checklist.map((section, index) => <details key={index}>
          <summary>{section.title}</summary><ul>{section.items.map((task, i) => <li key={i}>{task}</li>)}</ul>
        </details>)}
      </section>}
      {service.exclusions.length > 0 && <section><h2>Exclusions</h2>
        <ul>{service.exclusions.map((item, index) => <li key={index}>{item}</li>)}</ul></section>}
      {service.options.length > 0 && <section><h2>Available add-ons</h2>
        <ul>{service.options.map(option => <li key={option.id}>{option.name} · {formatPrice(option.price)}</li>)}</ul></section>}
      <Link className="public-service-cta" href="/workspace/customer">Book a service</Link>
    </>
  );
}
