import type { SurfaceStyle } from "../App";

export type SurfaceInfo = {
  id: SurfaceStyle;
  name: [en: string, fa: string];
  by: [en: string, fa: string];
  why: [en: string, fa: string];
  use: [en: string, fa: string];
};

/** Names and reasoning follow the Virtari color system decision. */
export const SURFACES: SurfaceInfo[] = [
  {
    id: "tonal", name: ["Tonal", "تنال"], by: ["Separates by lightness", "جدایی با روشنایی"],
    why: ["Each level is one gray step from the last. It reads the same in light and dark because it never needs a shadow.", "هر سطح دقیقاً یک پلهٔ خاکستری با سطح قبلی فاصله دارد. چون به سایه وابسته نیست، در روشن و تیره یکسان دیده می‌شود."],
    use: ["Products people work in all day", "محصولاتی که تمام روز با آن‌ها کار می‌شود"],
  },
  {
    id: "bordered", name: ["Bordered", "حاشیه‌دار"], by: ["Separates by line", "جدایی با خط"],
    why: ["One fill everywhere, two line weights. The quiet line is a container, the strong one is something you can use.", "یک رنگ زمینه برای همه و دو وزن خط. خط ملایم یعنی ظرف، خط پررنگ یعنی چیزی که می‌شود با آن کار کرد."],
    use: ["Tables, admin and dense data", "جدول‌ها، پنل مدیریت و دادهٔ فشرده"],
  },
  {
    id: "elevated", name: ["Shadow", "سایه‌دار"], by: ["Separates by height", "جدایی با ارتفاع"],
    why: ["The canvas drops one step so shadows have something to fall on. In dark, height becomes a lighter surface.", "بوم یک پله تیره‌تر می‌شود تا سایه دیده شود. در حالت تیره، ارتفاع با سطح روشن‌تر نشان داده می‌شود."],
    use: ["Dashboards and marketing pages", "داشبوردها و صفحه‌های معرفی"],
  },
  {
    id: "glass", name: ["Glass", "شیشه‌ای"], by: ["Separates by blur", "جدایی با محوشدگی"],
    why: ["Cards let 28% of the background through. That share is calculated so main text stays readable over any color.", "کارت‌ها ۲۸٪ از زمینه را عبور می‌دهند. این مقدار محاسبه شده تا متن اصلی روی هر رنگی خوانا بماند."],
    use: ["Media, music and personal apps", "رسانه، موسیقی و برنامه‌های شخصی"],
  },
  {
    id: "liquid-glass", name: ["Liquid glass", "شیشهٔ مایع"], by: ["Floats the controls", "کنترل‌های شناور"],
    why: ["Only bars, menus and floating controls turn to glass. Cards and forms stay solid, so content is never harder to read.", "فقط نوارها، منوها و کنترل‌های شناور شیشه‌ای می‌شوند. کارت‌ها و فرم‌ها یکدست می‌مانند تا محتوا همیشه خوانا باشد."],
    use: ["Mobile and touch-first apps", "موبایل و برنامه‌های لمسی"],
  },
];
