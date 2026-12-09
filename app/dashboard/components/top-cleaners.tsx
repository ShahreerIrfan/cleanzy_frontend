import { PanelHeading } from "./dashboard-panels";

export default function TopCleaners({ days }: { days: number }) {
  return (
    <section id="top-cleaners" className="dash-cleaners">
      <PanelHeading title="Top Cleaners" description={`Best performing cleaners (last ${days} days)`} />
      <p className="dash-empty-list">Cleaner rankings are unavailable for this period.</p>
    </section>
  );
}
