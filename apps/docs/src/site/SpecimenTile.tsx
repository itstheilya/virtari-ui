import type React from "react";
import { useTranslation } from "react-i18next";
import { SPECIMENS } from "./specimens";
import { useSite } from "./useSite";

/** A resting, non-interactive specimen that links to its component page. */
export function SpecimenTile({ id }: { id: string }) {
  const { t } = useTranslation();
  const { href } = useSite();
  const specimen = SPECIMENS[id];
  return (
    <div className="tile" data-tile={id} data-wide={specimen?.wide || undefined}>
      <div className="tile-shot" style={specimen?.fit ? { "--fit": specimen.fit } as React.CSSProperties : undefined} inert aria-hidden="true">{(specimen?.rest ?? specimen?.render)?.()}</div>
      <a className="tile-name" href={href(id)}>{t(`nav:${id}`, { defaultValue: id })}</a>
    </div>
  );
}
