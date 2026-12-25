import { lazy, Suspense } from "react";
import { SkeletonGroup } from "@virtari-packages/react-skeleton";
import { SampleShape } from "../components/PageSkeleton";

const Live = lazy(() => import("./specimens").then(module => ({
  default: ({ id }: { id: string }) => <>{module.SPECIMENS[id.startsWith("data-table") ? "data-table" : id]?.render()}</>,
})));

/** The live sample at the top of a component page. */
export function Specimen({ id }: { id: string }) {
  return <Suspense fallback={<SkeletonGroup className="wait-sample"><SampleShape /></SkeletonGroup>}><Live id={id} /></Suspense>;
}
