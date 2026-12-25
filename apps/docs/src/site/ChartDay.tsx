import "@virtari-packages/react-charts/styles";
import { ChartCard, DonutChart, LineChart, RankChart } from "@virtari-packages/react-charts";
import { Button } from "@virtari-packages/react-button";
import { IconChevronRight } from "@virtari-packages/react-icons";
import { memo, useCallback, useMemo, useState } from "react";
import { useSite } from "./useSite";

const OPENS = 7;
/** Orders per hour: coffee, pastry, lunch, juice, tea. */
const ORDERS = [
  [64, 38, 0, 6, 12], [118, 74, 0, 14, 20], [96, 61, 4, 19, 22], [70, 42, 12, 24, 18], [48, 25, 46, 31, 15], [42, 16, 112, 44, 14], [51, 20, 124, 48, 16],
  [58, 34, 62, 36, 22], [66, 52, 21, 30, 37], [61, 58, 10, 26, 48], [44, 36, 18, 22, 41], [28, 17, 52, 18, 30], [16, 9, 68, 14, 24], [9, 6, 41, 8, 17],
];
/** Share of those orders eaten in, taken away and delivered. */
const PLACES = [
  [18, 76, 6], [16, 78, 6], [28, 63, 9], [46, 42, 12], [44, 30, 26], [48, 22, 30], [51, 21, 28],
  [55, 27, 18], [62, 28, 10], [66, 25, 9], [57, 29, 14], [40, 22, 38], [34, 15, 51], [28, 14, 58],
];
const TOTALS = ORDERS.map(row => row.reduce((sum, value) => sum + value, 0));
const DAY = TOTALS.reduce((sum, value) => sum + value, 0);

type DayProps = { onHour: (index: number) => void };

/** Kept apart, so that moving along the line does not draw the line again. */
const Day = memo(function Day({ onHour }: DayProps) {
  const { say, fa } = useSite();
  const locale = fa ? "fa-IR" : "en-US";
  const data = useMemo(() => TOTALS.map((orders, index) => ({ hour: hourName(index, locale), orders })), [locale]);
  const series = useMemo(() => [{ key: "orders", label: say("Orders", "سفارش") }], [fa]);
  return (
    <ChartCard title={say("Orders today", "سفارش‌های امروز")} description={say("Hold and drag to compare two hours.", "نگه دارید و بکشید تا دو ساعت را مقایسه کنید.")}
      value={DAY} caption={say("All day", "کل روز")} locale={locale} tableToggle={tableWords(say)}>
      <LineChart data={data} x="hour" series={series} fill measure domain={[0, 300]} height={300} locale={locale}
        onActiveChange={point => { if (point) onHour(point.index); }} />
    </ChartCard>
  );
});

const hourName = (index: number, locale: string) => `${(OPENS + index).toLocaleString(locale)}:${(0).toLocaleString(locale, { minimumIntegerDigits: 2 })}`;
const tableWords = (say: (en: string, fa: string) => string) => ({ showTable: say("Show as table", "نمایش جدول"), showChart: say("Show as chart", "نمایش نمودار") });

/** One day in a café. The hour under the pointer decides what the other two charts show. */
export function ChartDay() {
  const { say, fa, href } = useSite();
  const locale = fa ? "fa-IR" : "en-US";
  const [hour, setHour] = useState(1);
  const onHour = useCallback((index: number) => setHour(index), []);
  const at = hourName(hour, locale);
  const drinks = [say("Coffee", "قهوه"), say("Pastry", "شیرینی"), say("Lunch", "ناهار"), say("Juice", "آبمیوه"), say("Tea", "چای")];
  const places = [say("Eat in", "در کافه"), say("Take away", "بیرون‌بر"), say("Delivery", "ارسال")];
  return (
    <section className="site-wrap sec charts" aria-labelledby="charts-title">
      <div className="sec-head">
        <div><h2 id="charts-title">{say("Point at an hour. Three charts answer.", "روی یک ساعت بروید. سه نمودار پاسخ می‌دهند.")}</h2>
          <p>{say("One day in a café, drawn with Virtari charts.", "یک روز در یک کافه، با نمودارهای ویرتاری.")}</p></div>
        <Button asChild variant="soft" rightSection={<IconChevronRight className="docs-directional-icon" size={16} />}><a href={href("charts")}>{say("All charts", "همهٔ نمودارها")}</a></Button>
      </div>
      <div className="charts-grid">
        <Day onHour={onHour} />
        <ChartCard title={say("Items", "اقلام")} description={say(`At ${at}`, `ساعت ${at}`)} tableToggle={tableWords(say)}>
          <RankChart data={drinks.map((label, index) => ({ key: String(index), label, value: ORDERS[hour][index] })).filter(item => item.value > 0)} locale={locale} />
        </ChartCard>
        <ChartCard title={say("Eat in or away", "داخل یا بیرون‌بر")} description={say(`At ${at}`, `ساعت ${at}`)} tableToggle={tableWords(say)}>
          <DonutChart data={places.map((label, index) => ({ key: String(index), label, value: Math.round(TOTALS[hour] * PLACES[hour][index] / 100) }))}
            caption={say("orders", "سفارش")} height={220} locale={locale} />
        </ChartCard>
      </div>
    </section>
  );
}
