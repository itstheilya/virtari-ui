import { SkiaReady } from "../SkiaReady";

const load = () => import("../ShaderDemos");

export const ShadersPage = () => <SkiaReady load={load} />;
