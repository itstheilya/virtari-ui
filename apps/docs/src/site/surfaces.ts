import type { SurfaceChoice } from "../App";

export type SurfaceInfo = {
  id: SurfaceChoice;
  name: [en: string, fa: string];
  by: [en: string, fa: string];
  /** What separates its surfaces, in one word. */
  cue: [en: string, fa: string];
  why: [en: string, fa: string];
  use: [en: string, fa: string];
};

/** Names and reasoning follow the Virtari color system decision. */
export const SURFACES: SurfaceInfo[] = [
  {
    id: "tonal", name: ["Tonal", "تنال"], by: ["Separates by lightness", "جدایی با روشنایی"], cue: ["Lightness", "روشنایی"],
    why: ["Each level is one gray step from the last. It reads the same in light and dark because it never needs a shadow.", "هر سطح دقیقاً یک پلهٔ خاکستری با سطح قبلی فاصله دارد. چون به سایه وابسته نیست، در روشن و تیره یکسان دیده می‌شود."],
    use: ["Products people work in all day", "محصولاتی که تمام روز با آن‌ها کار می‌شود"],
  },
  {
    id: "bordered", name: ["Bordered", "حاشیه‌دار"], by: ["Separates by line", "جدایی با خط"], cue: ["Line", "خط"],
    why: ["One fill everywhere, two line weights. The quiet line is a container, the strong one is something you can use.", "یک رنگ زمینه برای همه و دو وزن خط. خط ملایم یعنی ظرف، خط پررنگ یعنی چیزی که می‌شود با آن کار کرد."],
    use: ["Tables, admin and dense data", "جدول‌ها، پنل مدیریت و دادهٔ فشرده"],
  },
  {
    id: "elevated", name: ["Shadow", "سایه‌دار"], by: ["Separates by height", "جدایی با ارتفاع"], cue: ["Height", "ارتفاع"],
    why: ["The canvas drops one step so shadows have something to fall on. In dark, height becomes a lighter surface.", "بوم یک پله تیره‌تر می‌شود تا سایه دیده شود. در حالت تیره، ارتفاع با سطح روشن‌تر نشان داده می‌شود."],
    use: ["Dashboards and marketing pages", "داشبوردها و صفحه‌های معرفی"],
  },
  {
    id: "glass", name: ["Glass", "شیشه‌ای"], by: ["Separates by blur", "جدایی با محوشدگی"], cue: ["Blur", "محوشدگی"],
    why: ["Cards let 28% of the background through. That share is calculated so main text stays readable over any color.", "کارت‌ها ۲۸٪ از زمینه را عبور می‌دهند. این مقدار محاسبه شده تا متن اصلی روی هر رنگی خوانا بماند."],
    use: ["Media, music and personal apps", "رسانه، موسیقی و برنامه‌های شخصی"],
  },
  {
    id: "liquid-glass", name: ["Liquid glass", "شیشهٔ مایع"], by: ["Separates by light", "جدایی با نور"], cue: ["Light", "نور"],
    why: ["Bars, cards and controls are all glass with a lit edge. What is behind them is calmed first, so text stays readable.", "نوارها، کارت‌ها و کنترل‌ها همه شیشه‌اند و لبه‌ای روشن دارند. زمینهٔ پشت آن‌ها اول آرام می‌شود تا متن خوانا بماند."],
    use: ["Touch-first apps with little text", "برنامه‌های لمسی با متن کم"],
  },
  {
    id: "crystal", name: ["Crystal glass", "شیشهٔ کریستال"], by: ["Separates by calm light", "جدایی با نور آرام"], cue: ["Calm light", "نور آرام"],
    why: ["Liquid glass that is drawn once and then holds still. Only what moves under the finger stays live, so a long page scrolls easily.", "شیشهٔ مایعی که یک بار کشیده می‌شود و بعد آرام می‌ماند. فقط چیزی که زیر انگشت حرکت می‌کند زنده است، پس صفحهٔ بلند راحت اسکرول می‌شود."],
    use: ["Long pages on phones", "صفحه‌های بلند روی گوشی"],
  },
];

/** The attributes that put a mode on an element. Crystal glass is a way to draw liquid glass, so it has the same style and its own mode. */
export const wear = (id: SurfaceChoice) => ({
  "data-surface-style": id === "crystal" ? "liquid-glass" : id,
  "data-vds-liquid-mode": id === "crystal" ? "crystal" : id === "liquid-glass" ? "liquid" : undefined,
} as const);

/** The styles that need a picture behind them. */
export const GLASS: ReadonlySet<SurfaceChoice> = new Set<SurfaceChoice>(["glass", "liquid-glass", "crystal"]);
