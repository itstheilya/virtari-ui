import { SkiaReady } from "../SkiaReady";

const load = () => import("../ChartDemos");

export const ChartsPage = () => <SkiaReady load={load} />;
