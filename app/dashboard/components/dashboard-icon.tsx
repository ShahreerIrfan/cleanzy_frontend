import Image from "next/image";

export type IconName = "home" | "calendar" | "users" | "user" | "services" | "payments" | "reports" |
  "settings" | "menu" | "close" | "map-pin" | "search" | "bell" | "chevron-down" |
  "calendar-check" | "coins" | "arrow-right";

export default function DashboardIcon({ name }: { name: IconName }) {
  return <Image src={`/cleenzy/dashboard/icons/${name}.svg`} alt="" loading="eager" width={24} height={24} />;
}
