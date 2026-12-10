import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { djangoRequest } from "../auth-session";
import { formatPrice, type Service } from "../dashboard/services/types";
import "./public-services.css";

export default function ServicesPage() {
  return (
    <main className="public-services">
      <Link href="/">← Cleenzy home</Link><h1>Explore services</h1>
      <Suspense fallback={<p role="status">Loading services…</p>}><ServiceList /></Suspense>
    </main>
  );
}

async function ServiceList() {
  let response: Response | undefined;
  try { response = await djangoRequest("/api/services/"); }
  catch { /* Display a public catalog error below. */ }
  if (!response?.ok) return <p role="alert">The service catalog is temporarily unavailable.</p>;
  const services: Pick<Service, "id" | "name" | "slug" | "image_url" | "gallery" | "summary" | "base_price">[] = await response.json();
  if (!services.length) return <p>No services are currently listed.</p>;
  return <div className="public-service-list">{services.map(service => {
    const image = service.image_url || service.gallery?.[0]?.url;
    return <article key={service.id}>
      {image && <div className="public-service-card-image">
        <Image src={image} fill alt="" unoptimized sizes="(max-width: 600px) 90vw, 330px" referrerPolicy="no-referrer" />
      </div>}
      <h2><Link href={`/services/${service.slug}`}>{service.name}</Link></h2>
      {service.summary && <p>{service.summary}</p>}
      <p>From {formatPrice(service.base_price)}</p>
    </article>;
  })}</div>;
}
