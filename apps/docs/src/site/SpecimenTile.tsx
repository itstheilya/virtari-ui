import { useTranslation } from "react-i18next";
import { SPECIMENS } from "./specimens";
import { useSite } from "./useSite";

/** A resting, non-interactive specimen that links to its component page. */
export function SpecimenTile({ id }: { id: string }) {
  const { t } = useTranslation();
  const { href } = useSite();
  const specimen = SPECIMENS[id];
  return (
    <a className="tile" href={href(id)} data-wide={specimen?.wide || undefined}>
      <span className="tile-shot" inert aria-hidden="true">{specimen?.render()}</span>
      <span className="tile-name">{t(`nav:${id}`, { defaultValue: id })}</span>
    </a>
  );
}
