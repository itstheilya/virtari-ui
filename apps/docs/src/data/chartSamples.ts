import { toCalendar, type ChartRow, type StatusPoint } from "@virtari-packages/react-charts";

/* Fixed numbers, so the page looks the same on every visit. */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const byMonth = (fields: Record<string, number[]>): ChartRow[] =>
  MONTHS.map((month, i) => ({ month, ...Object.fromEntries(Object.entries(fields).map(([key, values]) => [key, values[i]])) }));

export const revenue = {
  year: byMonth({
    revenue: [42_100, 45_800, 44_200, 51_900, 56_300, 54_700, 61_800, 66_400, 64_900, 72_300, 78_600, 84_200],
    previous: [36_400, 38_100, 39_700, 41_200, 44_900, 46_100, 47_300, 51_200, 52_800, 55_400, 58_900, 61_700],
  }),
  half: byMonth({
    revenue: [0, 0, 0, 0, 0, 0, 58_200, 69_100, 62_300, 75_800, 73_400, 88_900],
    previous: [0, 0, 0, 0, 0, 0, 47_300, 51_200, 52_800, 55_400, 58_900, 61_700],
  }).slice(6),
};

export const forecast: ChartRow[] = byMonth({
  users: [1200, 1380, 1510, 1490, 1720, 1960, 2140, 2230, 2460, 2650, 2830, 3040],
}).map((row, i) => (i < 8 ? row : { ...row, low: Number(row.users) - (i - 7) * 90, high: Number(row.users) + (i - 7) * 130 }));

export const channels = byMonth({
  search: [18, 21, 23, 22, 27, 31, 30, 34, 37, 36, 41, 45],
  social: [9, 11, 10, 14, 16, 15, 19, 22, 21, 25, 24, 28],
  email: [7, 7, 9, 8, 10, 12, 11, 13, 14, 16, 15, 18],
  direct: [12, 11, 13, 14, 13, 15, 16, 15, 17, 18, 20, 19],
});

export const plans = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => ({
  day,
  free: [120, 132, 141, 138, 160, 96, 84][i],
  pro: [82, 91, 88, 104, 112, 61, 55][i],
  team: [34, 41, 46, 44, 58, 22, 19][i],
}));

export const profit = ["Q1", "Q2", "Q3", "Q4"].flatMap((quarter, q) =>
  ["2025", "2026"].map((year, y) => ({ at: `${quarter} ${year.slice(2)}`, order: y * 4 + q, profit: [[-12_000, 18_000], [6_000, 24_000], [-4_000, 31_000], [15_000, 42_000]][q]![y] })),
).sort((a, b) => a.order - b.order);

export const countries = [
  { country: "Canada", orders: 4820 },
  { country: "Germany", orders: 3910 },
  { country: "Turkey", orders: 3140 },
  { country: "Japan", orders: 2260 },
  { country: "Brazil", orders: 1480 },
];

export const latency = Array.from({ length: 24 }, (_, h) => {
  const wave = Math.sin(((h - 5) / 24) * Math.PI * 2);
  const p50 = Math.round(92 + wave * 26 + (h % 5) * 3);
  return { hour: `${String(h).padStart(2, "0")}:00`, p10: p50 - 34 - (h % 3) * 5, p50, p95: p50 + 70 + Math.round(wave * 40) + (h === 14 ? 96 : (h % 4) * 14) };
});

export const cash: ChartRow[] = [
  { step: "Opening", change: 48_000 },
  { step: "Sales", change: 36_500 },
  { step: "Refunds", change: -5_200 },
  { step: "Salaries", change: -27_400 },
  { step: "Ads", change: -9_800 },
  { step: "Grants", change: 12_000 },
  { step: "Closing", total: true },
];

export const candles: ChartRow[] = (() => {
  let close = 184;
  return Array.from({ length: 28 }, (_, i) => {
    const open = close;
    close = Math.round((open + Math.sin(i * 1.7) * 5.2 + Math.cos(i * 0.6) * 2.4 + 0.5) * 100) / 100;
    const spread = 1.6 + ((i * 7) % 5) * 0.7;
    return { day: `${i + 1} Nov`, open, close, high: Math.max(open, close) + spread, low: Math.min(open, close) - spread * 0.8 };
  });
})();

export const campaigns: ChartRow[] = Array.from({ length: 36 }, (_, i) => {
  const type = ["search", "social", "video"][i % 3]!;
  const base = { search: 24, social: 14, video: 34 }[type]!;
  const cost = Math.round(base + ((i * 37) % 23) - 8);
  return { name: `Campaign ${i + 1}`, type, cost, return: Math.round((cost * 0.09 + ((i * 13) % 11) * 0.22 + (type === "search" ? 1.2 : 0)) * 10) / 10, reach: 4000 + ((i * 53) % 29) * 2600 };
});

export const budget = [
  { key: "team", label: "Salaries", value: 48_200 },
  { key: "cloud", label: "Cloud", value: 17_900 },
  { key: "ads", label: "Marketing", value: 14_300 },
  { key: "office", label: "Office", value: 8_600 },
  { key: "other", label: "Other", value: 5_400, color: "neutral" as const },
];

export const goals = [
  { key: "move", label: "Move", value: 86 },
  { key: "focus", label: "Focus", value: 64 },
  { key: "sleep", label: "Sleep", value: 72 },
];

export const skills: ChartRow[] = [
  { skill: "Speed", now: 82, before: 61 },
  { skill: "Quality", now: 74, before: 78 },
  { skill: "Coverage", now: 68, before: 45 },
  { skill: "Uptime", now: 96, before: 90 },
  { skill: "Support", now: 71, before: 52 },
  { skill: "Cost", now: 58, before: 66 },
];

export const funnel = [
  { key: "visit", label: "Visits", value: 48_200 },
  { key: "signup", label: "Sign-ups", value: 21_700 },
  { key: "trial", label: "Trials", value: 12_400 },
  { key: "paid", label: "Paid", value: 5_900 },
];

export const flow = {
  nodes: [
    { key: "cards", label: "Card sales" }, { key: "transfer", label: "Transfers" }, { key: "grants", label: "Grants" },
    { key: "income", label: "Income", color: 1 as const },
    { key: "team", label: "Salaries", color: 7 as const }, { key: "ops", label: "Operations", color: 5 as const }, { key: "tax", label: "Tax", color: 6 as const }, { key: "save", label: "Savings", color: 8 as const },
  ],
  links: [
    { source: "cards", target: "income", value: 62 }, { source: "transfer", target: "income", value: 31 }, { source: "grants", target: "income", value: 12 },
    { source: "income", target: "team", value: 48 }, { source: "income", target: "ops", value: 24 }, { source: "income", target: "tax", value: 15 }, { source: "income", target: "save", value: 18 },
  ],
};

export const storage = [
  { key: "video", label: "Videos", value: 412 }, { key: "photo", label: "Photos", value: 268 }, { key: "design", label: "Design files", value: 154 },
  { key: "backup", label: "Backups", value: 121 }, { key: "docs", label: "Documents", value: 74 }, { key: "audio", label: "Audio", value: 58 },
  { key: "code", label: "Code", value: 41 }, { key: "mail", label: "Mail", value: 29 }, { key: "logs", label: "Logs", value: 17 },
];

export const calendar = toCalendar(
  Array.from({ length: 182 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 5, 29) + i * 86_400_000);
    const weekend = date.getUTCDay() % 6 === 0;
    const value = Math.max(0, Math.round((Math.sin(i / 9) + 1.1) * 4 + ((i * 31) % 7) - 3 - (weekend ? 5 : 0)));
    return { date: date.toISOString().slice(0, 10), value };
  }),
  { locale: "en" },
);

const HOURS = ["8", "10", "12", "14", "16", "18", "20", "22"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const visits = {
  rows: DAYS,
  columns: HOURS,
  cells: DAYS.flatMap((row, r) => HOURS.map((column, c) => ({ row, column, value: Math.round((Math.sin((c + 1) / 2.4) + 1.15) * (r > 4 ? 18 : 40) + ((r * 5 + c * 3) % 13)) }))),
};

export const uptime: StatusPoint[] = Array.from({ length: 60 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 9, 26) + i * 86_400_000);
  const label = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(date);
  if (i === 17) return { label, status: "down", detail: "42 min" };
  if (i === 18 || i === 41) return { label, status: "warning", detail: "Slow responses" };
  if (i < 3) return { label, status: "none" };
  return { label, status: "ok" };
});
