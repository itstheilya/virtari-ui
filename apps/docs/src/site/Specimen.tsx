import { lazy, Suspense } from "react";

const Live = lazy(() => import("./specimens").then(module => ({
  default: ({ id }: { id: string }) => <>{module.SPECIMENS[id.startsWith("data-table") ? "data-table" : id]?.render()}</>,
})));

/** The live sample at the top of a component page. */
export function Specimen({ id }: { id: string }) {
  return <Suspense fallback={null}><Live id={id} /></Suspense>;
}
