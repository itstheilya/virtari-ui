import "@virtari-packages/react-charts/styles";
import { BarChart } from "@virtari-packages/react-charts";
import { useMemo } from "react";
import { useSite } from "./useSite";

const VISITS = [[62, 41], [78, 46], [71, 52], [96, 58], [112, 63], [104, 74]] as const;

export default function ChartSpecimen() {
  const { say } = useSite();
  const months = say("Jan Feb Mar Apr May Jun", "دی بهمن اسفند فروردین اردیبهشت خرداد").split(" ");
  const label = say("Visits", "بازدیدها");
  const [web, app] = [say("Web", "وب"), say("App", "اپ")];
  const data = useMemo(() => VISITS.map(([a, b], i) => ({ month: months[i], web: a, app: b })), [months.join()]);
  const series = useMemo(() => [{ key: "web", label: web }, { key: "app", label: app }], [web, app]);
  return <BarChart label={label} data={data} x="month" series={series} layout="stacked" height={180} hideValues />;
}
