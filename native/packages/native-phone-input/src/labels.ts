import type { PhoneLocale } from "./countries";

export interface PhoneInputLabels {
  /** Names the country button and titles the sheet. */
  country: string;
  search: string;
  clearSearch: string;
  empty: string;
  close: string;
}

export const LABELS: Record<PhoneLocale, PhoneInputLabels> = {
  en: { country: "Country", search: "Search by country or code", clearSearch: "Clear search", empty: "No matching country", close: "Close" },
  fa: { country: "کشور", search: "جست‌وجوی کشور یا کد", clearSearch: "پاک کردن جست‌وجو", empty: "هیچ کشوری یافت نشد", close: "بستن" },
  ar: { country: "الدولة", search: "ابحث عن دولة أو رمز", clearSearch: "مسح البحث", empty: "لم يتم العثور على دولة", close: "إغلاق" },
};
