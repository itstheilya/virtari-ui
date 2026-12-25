import { useTranslation } from "react-i18next";
import { Skeleton, SkeletonGroup } from "@virtari-packages/react-skeleton";
import { NAV_ITEMS } from "./navigation";
import { isComponentPage } from "../site/catalog";
import { NATIVE_ONLY } from "../site/platform";

type PageSkeletonProps = { page: string; title: string; description: string };

/** The shape of a sample on the stage of a component page. */
export function SampleShape() {
  return (
    <div className="wait-card">
      <Skeleton circle width={48} height={48} />
      <div className="wait-lines"><Skeleton width="70%" height={14} /><Skeleton width="45%" height={14} /></div>
      <Skeleton height={112} style={{ borderRadius: "var(--vds-radius-card)" }} />
      <div className="wait-actions"><Skeleton width={112} height={40} /><Skeleton width={88} height={40} /></div>
    </div>
  );
}

/** The page that was asked for, at the moment it was asked for: its title is real, the rest is the shape of what comes. */
export function PageSkeleton({ page, title, description }: PageSkeletonProps) {
  const { t } = useTranslation();
  /* Glass takes its picture of the page without the skeleton, which is about to go. */
const busy = { "aria-busy": true, "data-vds-glass-skip": "" } as const;
  const loading = <p role="status" className="site-hidden-heading">{t("page.loading")}</p>;

  if (page === "home") return (
    <main {...busy} className="site-wrap page-wait">
      {loading}
      <div className="wait-part">
        <SkeletonGroup className="wait-hero">
          <div className="wait-lines">
            <Skeleton width="58%" height="clamp(56px, 11vw, 168px)" />
            <Skeleton width="76%" height="clamp(56px, 11vw, 168px)" />
          </div>
          <div className="wait-lines">
            <Skeleton width="min(100%, 30rem)" height={18} />
            <Skeleton width="min(70%, 22rem)" height={18} />
          </div>
          <div className="wait-actions"><Skeleton width={176} height={48} /><Skeleton width={136} height={48} /></div>
        </SkeletonGroup>
      </div>
    </main>
  );

  const groupKey = NAV_ITEMS.find(group => group.items.includes(page))?.groupKey;
  const heading = (
    <div className="docs-page-title">
      {groupKey && <p className="docs-eyebrow">{t(groupKey)}</p>}
      <h1>{title}</h1>
      <p className="docs-lead">{description}</p>
    </div>
  );

  if (page === "components") return (
    <main {...busy} className="site-wrap gallery page-wait">
      {loading}
      <header className="gallery-head">{heading}</header>
      <div className="wait-part">
        <SkeletonGroup className="wall-grid">
          {Array.from({ length: 12 }, (_, index) => <div key={index} className="wait-tile"><Skeleton height={264} style={{ borderRadius: "var(--vds-radius-card)" }} /><Skeleton width="42%" height={16} /></div>)}
        </SkeletonGroup>
      </div>
    </main>
  );

  return (
    <main {...busy} className="docs-main page-wait">
      {loading}
      <header className="docs-page-intro">{heading}</header>
      <div className="wait-part">
        <SkeletonGroup>
          <div className="wait-actions"><Skeleton width="min(60%, 21rem)" height={40} style={{ borderRadius: "var(--vds-radius-control-action)" }} /><Skeleton width={112} height={40} style={{ borderRadius: "var(--vds-radius-control-action)" }} /></div>
          {isComponentPage(page) && !NATIVE_ONLY.has(page) && <div className="wait-stage"><SampleShape /></div>}
          <div className="wait-text">
            {[72, 58].map(width => (
              <div key={width} className="wait-lines">
                <Skeleton width={`${width / 2}%`} height={28} />
                <Skeleton width="100%" height={14} />
                <Skeleton width={`${width}%`} height={14} />
                <Skeleton height={176} style={{ borderRadius: "var(--vds-radius-card)" }} />
              </div>
            ))}
          </div>
        </SkeletonGroup>
      </div>
    </main>
  );
}
