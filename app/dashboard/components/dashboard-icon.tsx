const paths = {
  home: "m3 10 9-7 9 7v10h-6v-6H9v6H3z",
  calendar: "M7 3v4m10-4v4M4 10h16M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm4 10h.01m4 0h.01m4 0h.01m-8 3h.01m4 0h.01",
  booking: "M7 3v4m10-4v4M4 10h16M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm4 10 3 3 5-5",
  users: "M16 17a4 4 0 0 0-8 0v3h8zm-1-7a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM5.5 9a2 2 0 1 0 0 4m13-4a2 2 0 1 1 0 4M5 14a4 4 0 0 0-3 4v1h3m14-5a4 4 0 0 1 3 4v1h-3",
  cleaner: "M7 11a5 5 0 0 0 10 0V7a5 5 0 0 0-10 0zm0 6c-3 1-4 3-4 5h18c0-2-1-4-4-5m-10-6 2-2h6l2 2",
  sparkle: "M11 2l2.4 6.6L20 11l-6.6 2.4L11 20l-2.4-6.6L2 11l6.6-2.4zM20 2v6m-3-3h6m-3 12v5m-2.5-2.5h5",
  payment: "M3 6h18v13H3zM3 10h18M7 15h4",
  reports: "M5 21v-5m5 5v-9m5 9V8m5 13V3",
  settings: "M9 3h6l.5 3 2 .9 2.6-1.1 2.5 4.3-2.2 1.9v2l2.2 1.9-2.5 4.3-2.6-1.1-2 .9-.5 2H9l-.5-2-2-.9-2.6 1.1-2.5-4.3 2.2-1.9v-2l-2.2-1.9 2.5-4.3L6.5 7l2-.9zM15 12.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  pin: "M20 8c0 5-8 13-8 13S4 13 4 8a8 8 0 1 1 16 0zM15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0zm-2 4 6 6",
  bell: "M5 11c0-5 2-7 7-7s7 2 7 7v4l2 3H3l2-3zm5 10h4",
  chevron: "m7 9 5 5 5-5",
  trend: "m2 18 7-7 5 4 8-9m-6 0h6v6",
  coins: "M11 7c0 2 2.5 3 5.5 3S22 9 22 7V5m-11 0c0-2 2.5-3 5.5-3S22 3 22 5s-2.5 3-5.5 3S11 7 11 5zm11 3v5c0 2-3 3-6 3m-3-3c0 2-2.5 3-5.5 3S2 15 2 13v-2m0 0c0-2 2.5-3 5.5-3s5.5 1 5.5 3-2.5 3-5.5 3S2 13 2 11zm0 3v5c0 2 2.5 3 5.5 3s5.5-1 5.5-3v-5",
  award: "M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-4 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM7 15l-3 7 4-2 2 2 2-6m5-1 3 7-4-2-2 2-2-6",
  layers: "m2 7 10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5",
  arrow: "M3 12h17m-6-6 6 6-6 6",
} as const;

export type IconName = keyof typeof paths;

export default function DashboardIcon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={name === "home" ? "currentColor" : "none"}
      stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
