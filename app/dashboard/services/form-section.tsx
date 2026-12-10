import type { ReactNode } from "react";
import DashboardIcon, { type IconName } from "../components/dashboard-icon";

export default function FormSection({ title, description, icon, tone, children }: {
  title: string; description?: string; icon: IconName; tone: "mint" | "blue" | "teal"; children: ReactNode;
}) {
  return (
    <section className="catalog-form-section">
      <header><span data-tone={tone}><DashboardIcon name={icon} /></span>
        <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
      </header>
      <div className="catalog-section-body">{children}</div>
    </section>
  );
}
