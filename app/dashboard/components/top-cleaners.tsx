import Image from "next/image";
import DashboardIcon from "./dashboard-icon";
import { PanelHeading } from "./dashboard-panels";

const cleaners = [
  { name: "Maria P.", image: "maria", jobs: 112, rating: "4.98", revenue: "5,942" },
  { name: "James L.", image: "james", jobs: 98, rating: "4.95", revenue: "5,288" },
  { name: "Aisha K.", image: "aisha", jobs: 94, rating: "4.94", revenue: "5,117" },
  { name: "David R.", image: "david", jobs: 86, rating: "4.91", revenue: "4,689" },
  { name: "Sophie M.", image: "sophie", jobs: 81, rating: "4.90", revenue: "4,421" },
];

export default function TopCleaners() {
  return (
    <section className="dash-panel dash-cleaners">
      <PanelHeading icon="award" title="Top Cleaners" description="Best performing cleaners (last 30 days)" />
      <ol>{cleaners.map(({ name, image, jobs, rating, revenue }, index) => (
        <li key={image}>
          <span className="dash-rank">{index + 1}</span>
          <Image src={`/cleenzy/dashboard/${image}.webp`} width={35} height={35} alt="" />
          <div><strong>{name}</strong><small>{jobs} bookings</small></div>
          <span className="dash-rating"><b aria-label="Rating">★</b> {rating}</span>
          <strong>CAD ${revenue}</strong>
        </li>
      ))}</ol>
      <span className="dash-panel-link">View Cleaner Performance <DashboardIcon name="arrow" /></span>
    </section>
  );
}
