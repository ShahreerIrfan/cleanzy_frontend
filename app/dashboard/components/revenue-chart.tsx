import DashboardIcon from "./dashboard-icon";
import { PanelHeading } from "./dashboard-panels";

const values = [26.5, 29, 29.5, 28, 33, 32, 35.8, 31.2, 33.6, 35.8, 38.6, 39, 43.8, 41, 40.6, 43.8, 48.3, 46.8, 52, 51.3, 56.32];
const xTicks = [1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31];
const yTicks = [70, 60, 50, 40, 30, 20];
const plot = { left: 94, right: 766, top: 22, bottom: 192 };
const yFor = (value: number) => plot.bottom - (value - 20) * (plot.bottom - plot.top) / 50;
const points = values.map((value, index) => ({
  x: plot.left + index * (plot.right - plot.left) / (values.length - 1),
  y: yFor(value),
}));

const curve = points.slice(1).reduce((path, point, index) => {
  const previous = points[index];
  const midpoint = (previous.x + point.x) / 2;
  return path + ` C${midpoint} ${previous.y} ${midpoint} ${point.y} ${point.x} ${point.y}`;
}, `M${points[0].x} ${points[0].y}`);

export default function RevenueChart() {
  const last = points[points.length - 1];
  return (
    <section className="dash-panel dash-revenue">
      <PanelHeading icon="trend" title="Revenue Overview" description="Total revenue from cleaning bookings">
        <span className="dash-control dash-period">Last 30 Days <DashboardIcon name="chevron" /></span>
      </PanelHeading>
      <svg className="dash-revenue-chart" viewBox="0 0 782 222" role="img"
        aria-label="December revenue trends upward from about CAD 26,500 to CAD 56,320, up 18.7 percent.">
        <defs>
          <linearGradient id="revenue-fill" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#93e67f" stopOpacity=".75" />
            <stop offset="100%" stopColor="#d2f4e3" stopOpacity=".5" />
          </linearGradient>
        </defs>
        {yTicks.map((tick) => (
          <g key={tick}>
            <text x="80" y={yFor(tick)} textAnchor="end" dominantBaseline="middle">CAD ${tick},000</text>
            <path className="dash-chart-grid" d={`M${plot.left} ${yFor(tick)}H${plot.right}`} />
          </g>
        ))}
        {xTicks.map((tick, index) => {
          const x = plot.left + index * (plot.right - plot.left) / (xTicks.length - 1);
          return (
            <g key={tick}>
              <path className="dash-chart-grid" d={`M${x} ${plot.top}V${plot.bottom}`} />
              <text x={x} y="213" textAnchor="middle">Dec {tick}</text>
            </g>
          );
        })}
        <path d={`${curve}V${plot.bottom}H${plot.left}Z`} fill="url(#revenue-fill)" />
        <path d={`M${plot.left} ${plot.top}V${plot.bottom}H${plot.right}`} fill="none" stroke="#c6d1df" />
        <path d={curve} fill="none" stroke="#079522" strokeWidth="3.7" />
        {points.map(({ x, y }, index) => (
          <circle key={x} cx={x} cy={y} r={index === points.length - 1 ? 5.5 : 2.8}
            fill="#fff" stroke="#079522" strokeWidth="2.8" />
        ))}
        <g transform={`translate(${last.x - 94} 7)`}>
          <rect width="103" height="46" rx="9" fill="#008315" />
          <path d="M85 44h13l-6 9z" fill="#008315" />
          <text className="dash-chart-highlight" x="51" y="19" textAnchor="middle">CAD $56,320</text>
          <text className="dash-chart-highlight" x="51" y="37" textAnchor="middle">▲ +18.7%</text>
        </g>
      </svg>
    </section>
  );
}
