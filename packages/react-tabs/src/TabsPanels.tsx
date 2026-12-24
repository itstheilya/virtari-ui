import { cn } from "@virtari-packages/utils";
import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { TabsLinkContext, chooseTab, type TabsLink } from "./tabs-link";
import { useCarouselSwipe } from "./use-carousel-swipe";

export interface TabsPanelsProps {
  children: ReactNode;
  className?: string;
  /** Enable swipe/drag to navigate between panels. Default true. */
  swipeable?: boolean;
  /** Minimum pointer drag (px) to commit a tab change. Default 50. */
  swipeThreshold?: number;
  /** Restrict swipe interaction to touch-only devices (pointer: coarse).
   *  Default true — desktop users still change tabs via the list. */
  touchOnly?: boolean;
  /** Controls how many tab panels stay mounted.
   *  - `all`: preserves the previous behavior by mounting every panel.
   *  - `adjacent`: mounts only the active panel and its previous/next
   *    neighbors, keeping swipe responsive without paying the cost for
   *    distant heavy panels.
   *
   *  Default `all` to avoid changing existing behavior. */
  mountStrategy?: TabsPanelsMountStrategy;
  ref?: Ref<HTMLDivElement>;
}

export type TabsPanelsMountStrategy = "all" | "adjacent";

type TabsPanelChildProps = {
  forceMount?: true;
};

/**
 * Carousel-style container for `TabsContent`. By default it mounts all panels
 * at once (via `forceMount`), lays them out in a horizontal track, and
 * translates the track based on the active tab. Use
 * `mountStrategy="adjacent"` for heavy tab content.
 *
 * ```tsx
 * <Tabs defaultValue="a">
 *   <TabsList>...</TabsList>
 *   <TabsPanels>
 *     <TabsContent value="a">A</TabsContent>
 *     <TabsContent value="b">B</TabsContent>
 *   </TabsPanels>
 * </Tabs>
 * ```
 */
export function TabsPanels({
  children,
  className,
  swipeable = true,
  swipeThreshold = 50,
  touchOnly = true,
  mountStrategy = "all",
  ref,
}: TabsPanelsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTouch, setIsTouch] = useState(!touchOnly);
  const link = useContext(TabsLinkContext);
  /* While the list's indicator is dragged the track goes where it goes. */
  const following = useRef(false);
  const [passing, setPassing] = useState<number | null>(null);

  /* Clone children to add `forceMount` to the panels required by the selected
     mounting strategy, and wrap each in a slide frame. */
  const slides: ReactElement[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const idx = slides.length;
    const shouldForceMount =
      mountStrategy === "all" ||
      Math.abs(idx - activeIndex) <= 1 ||
      (passing !== null && Math.abs(idx - passing) <= 1);
    const cloned = shouldForceMount
      ? cloneElement(child as ReactElement<TabsPanelChildProps>, {
          forceMount: true,
        })
      : (child as ReactElement);
    slides.push(cloned);
  });
  const slideCount = slides.length;

  /* Touch-only gate. Switch to "active" once a pointer-coarse media query
     matches, so desktop users still use tab clicks. */
  useLayoutEffect(() => {
    if (!touchOnly) {
      setIsTouch(true);
      return;
    }
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(pointer: coarse)");
    const apply = () => setIsTouch(mq.matches);
    apply();
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, [touchOnly]);

  /* Track which panel is active via DOM attribute (the primitive sets
     data-state="active" on the visible panel). */
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const update = () => {
      const activePanel = container.querySelector<HTMLElement>(
        ':scope > .vds-tabs-panels-track > .vds-tabs-panels-slide > [role="tabpanel"][data-state="active"]',
      );
      const slide = activePanel?.closest<HTMLElement>(".vds-tabs-panels-slide");
      const idx = Number(slide?.dataset.index);
      if (Number.isInteger(idx) && idx >= 0) {
        setActiveIndex((prev) => {
          if (idx === prev) return prev;
          if (mountStrategy === "adjacent" && Math.abs(idx - prev) > 1 && !following.current) {
            const track = trackRef.current;
            if (track) track.style.transition = "none";
          }
          return idx;
        });
      }
    };
    update();

    const mo = new MutationObserver(update);
    mo.observe(container, {
      attributes: true,
      attributeFilter: ["data-state"],
      childList: true,
      subtree: true,
    });
    return () => mo.disconnect();
  }, [slideCount, mountStrategy]);

  /* The trigger of a panel: the primitive writes its ID onto the panel. */
  const tabOf = useCallback((index: number) => {
    const container = containerRef.current;
    const panel = container?.querySelector<HTMLElement>(
      `:scope > .vds-tabs-panels-track > .vds-tabs-panels-slide[data-index="${index}"] > [role="tabpanel"]`,
    );
    if (!container || !panel) return null;
    const labelled = document.getElementById(panel.getAttribute("aria-labelledby") ?? "");
    if (labelled instanceof HTMLButtonElement) return labelled;

    /* A panel labelled by something else: match the trigger by
       `aria-controls`, then by its place in the list. */
    const root = container.closest<HTMLElement>(".vds-tabs") ?? document.body;
    const triggers = Array.from(
      root.querySelector('[role="tablist"]')?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [],
    );
    return triggers.find((t) => t.getAttribute("aria-controls") === panel.id) ?? triggers[index] ?? null;
  }, []);

  useLayoutEffect(() => {
    if (!link) return;
    const slideOf = (tab: HTMLElement) =>
      Array.from({ length: slideCount }, (_, i) => i).find((i) => tabOf(i) === tab);
    const panels: TabsLink["panels"] = {
      follow(tab, next, share) {
        const track = trackRef.current;
        const from = slideOf(tab);
        const to = slideOf(next);
        if (!track || from === undefined || to === undefined) return;
        following.current = true;
        const position = from + (to - from) * share;
        const sign = getComputedStyle(track).direction === "rtl" ? 1 : -1;
        track.style.transition = "none";
        track.style.transform = `translateX(calc(${(sign * position).toFixed(5)} * (100% + var(--tabs-panels-gap, 0px))))`;
        setPassing(Math.max(0, Math.min(slideCount - 1, Math.round(position))));
      },
      land() {
        const track = trackRef.current;
        if (!following.current || !track) return;
        following.current = false;
        setPassing(null);
        // Already there: the CSS position takes over without its transition.
        track.style.transform = "";
        void track.offsetWidth;
        track.style.transition = "";
      },
    };
    link.panels = panels;
    return () => {
      if (link.panels === panels) link.panels = null;
    };
  }, [link, slideCount, tabOf]);

  const pullIndicator = useCallback(
    (position: number) => {
      following.current = false;
      const index = Math.max(0, Math.min(slideCount - 1, Math.floor(position)));
      const tab = tabOf(index);
      if (tab) link?.indicator?.pull(tab, position > index ? tabOf(index + 1) : null, position - index);
    },
    [link, slideCount, tabOf],
  );
  const releaseIndicator = useCallback(() => link?.indicator?.release(), [link]);

  const activateByDirection = useCallback(
    (direction: "next" | "prev") => {
      const target =
        direction === "next"
          ? Math.min(activeIndex + 1, slideCount - 1)
          : Math.max(activeIndex - 1, 0);
      const trigger = target === activeIndex ? null : tabOf(target);
      if (!trigger || trigger.disabled || trigger.hasAttribute("data-disabled")) {
        return false;
      }
      chooseTab(trigger);
      return true;
    },
    [activeIndex, slideCount, tabOf],
  );

  useCarouselSwipe(containerRef, trackRef, {
    enabled: swipeable && isTouch && slideCount > 1,
    activeIndex,
    slideCount,
    threshold: swipeThreshold,
    onCommit: activateByDirection,
    onDrag: pullIndicator,
    onRelease: releaseIndicator,
  });

  /* After any activeIndex change (commit from swipe, or an external tab
     click), clear any inline transform/transition left on the track so the
     CSS-driven `translateX(var(--tabs-panels-tx))` baseline takes over. The
     CSS transition then animates from the drag position (if any) to the new
     baseline in one continuous movement. */
  useEffect(() => {
    const track = trackRef.current;
    if (!track || following.current) return;
    track.style.transform = "";
    track.style.transition = "";
  }, [activeIndex]);

  const setRef = (node: HTMLDivElement | null) => {
    containerRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as { current: HTMLDivElement | null }).current = node;
  };

  return (
    <div
      ref={setRef}
      className={cn("vds-tabs-panels", className)}
      data-swipeable={swipeable && isTouch ? "true" : undefined}
      data-mount-strategy={mountStrategy}
    >
      <div
        ref={trackRef}
        className="vds-tabs-panels-track"
        style={
          {
            "--tabs-panels-tx": `calc(${-activeIndex} * (100% + var(--tabs-panels-gap, 0px)))`,
          } as CSSProperties
        }
      >
        {slides.map((slide, idx) => (
          <div
            key={(slide.key as string | number | null) ?? idx}
            className="vds-tabs-panels-slide"
            data-index={idx}
            data-active={idx === activeIndex ? "true" : undefined}
            // Set the native property because React 18 does not serialize
            // the boolean inert attribute (React 19 does).
            ref={(node) => { if (node) node.inert = idx !== activeIndex; }}
            aria-hidden={idx !== activeIndex ? true : undefined}
          >
            {slide}
          </div>
        ))}
      </div>
    </div>
  );
}
