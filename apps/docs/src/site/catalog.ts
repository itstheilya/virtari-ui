import { NAV_ITEMS } from "../components/navigation";
import { NATIVE_ONLY } from "./platform";

const COMPONENT_GROUPS = ["groups.formControls", "groups.display", "groups.overlays", "groups.navigation", "groups.layout", "groups.data"];
const SHOWCASES = new Set(["data-table-users", "data-table-products", "data-table-orders"]);

export const CATALOG = NAV_ITEMS
  .filter(group => COMPONENT_GROUPS.includes(group.groupKey))
  .map(group => ({ ...group, items: group.items.filter(item => !SHOWCASES.has(item)) }));

const COMPONENT_IDS = new Set(CATALOG.flatMap(group => group.items));
export const isComponentPage = (id: string) => COMPONENT_IDS.has(id) || SHOWCASES.has(id) || NATIVE_ONLY.has(id);

/** Components in the source registry. `scripts/build-source-registry.mjs` owns the list. */
export const COMPONENT_COUNT = 69;
