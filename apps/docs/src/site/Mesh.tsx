import contour from "../assets/mesh/contour.avif";
import contourSmall from "../assets/mesh/contour-sm.avif";
import film from "../assets/mesh/film.avif";
import filmSmall from "../assets/mesh/film-sm.avif";
import molten from "../assets/mesh/molten.avif";
import moltenSmall from "../assets/mesh/molten-sm.avif";

export type MeshName = "molten" | "contour" | "film";

export const MESHES: Record<MeshName, { large: string; small: string; name: [en: string, fa: string] }> = {
  molten: { large: molten, small: moltenSmall, name: ["Molten", "مذاب"] },
  contour: { large: contour, small: contourSmall, name: ["Contour", "تراز"] },
  film: { large: film, small: filmSmall, name: ["Film", "پرده"] },
};

/** The small file is 900 pixels wide: enough for phones and thumbnails. */
export const meshSources = (name: MeshName) => `${MESHES[name].small} 900w, ${MESHES[name].large} 1600w`;

/** The picture behind a glass surface. Decorative, so it has no text alternative. */
export function Mesh({ name = "molten", small = false }: { name?: MeshName; small?: boolean }) {
  return <img className="site-mesh" src={MESHES[name].small} srcSet={small ? undefined : meshSources(name)} sizes="100vw" alt="" aria-hidden="true" draggable={false} decoding="async" loading={small ? "lazy" : undefined} />;
}
