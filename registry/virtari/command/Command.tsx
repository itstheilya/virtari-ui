import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Command as CommandPrimitive, defaultFilter, useCommandState } from "cmdk";
import { bidiText } from "../../lib/utils/bidiText";
import { cn } from "../../lib/utils/cn";
import { controlText } from "../../lib/utils/controlText";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useTravelingHighlight } from "../../lib/utils/useTravelingHighlight";
import { KbdShortcut } from "../kbd";

/* Root */

export interface CommandRootProps
  extends ComponentPropsWithoutRef<typeof CommandPrimitive> {}

const startsWord = (text: string, query: string) => {
  for (let at = text.indexOf(query); at >= 0; at = text.indexOf(query, at + 1)) {
    if (at === 0 || !/[\p{L}\p{N}]/u.test(text[at - 1])) return true;
  }
  return false;
};

/**
 * cmdk's fuzzy score alone lets letters scattered over a long label, or a
 * keyword, beat the item whose name starts with the query. Rank in tiers:
 * a word of the label starts with the query, then the query appears whole
 * in the label or starts a keyword, then any fuzzy match.
 */
function rankedFilter(value: string, search: string, keywords?: string[]): number {
  const fuzzy = defaultFilter(value, search, keywords);
  if (fuzzy <= 0) return 0;
  const label = value.toLowerCase();
  const query = search.trim().toLowerCase();
  if (!query) return fuzzy;
  const tier = startsWord(label, query)
    ? 2
    : label.includes(query) || keywords?.some((keyword) => startsWord(keyword.toLowerCase(), query))
      ? 1
      : 0;
  return tier * 2 + fuzzy;
}

export const CommandRoot = forwardRef<HTMLDivElement, CommandRootProps>(
  function CommandRoot({ className, filter = rankedFilter, ...props }, ref) {
    return (
      <CommandPrimitive
        ref={ref}
        className={cn("vds-command", className)}
        filter={filter}
        {...props}
      />
    );
  },
);

/* Input */

export interface CommandInputProps
  extends ComponentPropsWithoutRef<typeof CommandPrimitive.Input> {
  /** Before the text, such as a search icon. Decorative: hidden from screen readers. */
  leftSection?: ReactNode;
  /** After the text, such as a key hint or a close button. */
  rightSection?: ReactNode;
}

export const CommandInput = forwardRef<HTMLInputElement, CommandInputProps>(
  function CommandInput({ className, leftSection, rightSection, ...props }, ref) {
    return (
      <div className="vds-command-input-wrapper">
        {leftSection ? (
          <span className="vds-command-input-left" aria-hidden="true">
            {leftSection}
          </span>
        ) : null}
        <CommandPrimitive.Input
          ref={ref}
          className={cn("vds-command-input vds-bidi-field", className)}
          {...props}
        />
        {rightSection ? (
          <span className="vds-command-input-right">{rightSection}</span>
        ) : null}
      </div>
    );
  },
);

/* List, Group, Item, Empty, Loading, Separator, Footer */

/**
 * cmdk sorts the items inside a group but leaves the groups where they are
 * (it looks a group up by id in an attribute that holds its heading), so the
 * best match could sit below a weak one from an earlier group. Order the
 * groups by their best item, and put them back when the search is cleared.
 */
function useGroupOrder(listRef: React.RefObject<HTMLDivElement | null>) {
  const search = useCommandState((state) => state.search);
  const scores = useCommandState((state) => state.filtered.items);
  const authored = useRef<Element[] | null>(null);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const groups = Array.from(list.querySelectorAll('[cmdk-group=""]'));
    const place = (ordered: Element[]) => ordered.forEach((group) => group.parentElement?.appendChild(group));
    if (!search) {
      if (authored.current) place(authored.current.filter((group) => group.isConnected));
      authored.current = null;
      return;
    }
    const order = (authored.current ??= groups);
    const best = (group: Element) =>
      Math.max(0, ...Array.from(group.querySelectorAll('[cmdk-item=""]'), (item) => scores.get(item.id) ?? 0));
    // Equal scores keep the authored order, whatever was typed before.
    const ranked = groups
      .map((group) => [group, best(group)] as const)
      .sort((a, b) => b[1] - a[1] || order.indexOf(a[0]) - order.indexOf(b[0]));
    if (ranked.some(([group], index) => group !== groups[index])) place(ranked.map(([group]) => group));
  }, [listRef, scores, search]);
}

export interface CommandListProps
  extends ComponentPropsWithoutRef<typeof CommandPrimitive.List> {}

export const CommandList = forwardRef<HTMLDivElement, CommandListProps>(
  function CommandList({ className, ...props }, ref) {
    const highlightRef = useTravelingHighlight('[cmdk-item][data-selected="true"]', "--vds-command-item-bg-selected");
    const groupsRef = useRef<HTMLDivElement>(null);
    const listRef = useComposedRefs<HTMLDivElement>(highlightRef, groupsRef, ref);
    useGroupOrder(groupsRef);
    // Results that mount later, while typing, must appear at once.
    const [entering, setEntering] = useState(true);
    useEffect(() => {
      const list = groupsRef.current;
      // cmdk scrolls the first item into view while the list is still opening,
      // which would leave the heading above it cut off.
      const holdTop = () => {
        const selected = list?.querySelector('[cmdk-item][data-selected="true"]');
        if (list && selected === list.querySelector("[cmdk-item]")) list.scrollTop = 0;
      };
      const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(holdTop);
      if (list) observer?.observe(list);
      const timer = window.setTimeout(() => {
        observer?.disconnect();
        setEntering(false);
      }, 250);
      return () => {
        observer?.disconnect();
        window.clearTimeout(timer);
      };
    }, []);
    return (
      <CommandPrimitive.List
        ref={listRef}
        data-entering={entering || undefined}
        className={cn("vds-command-list", className)}
        {...props}
      />
    );
  },
);

export interface CommandGroupProps
  extends ComponentPropsWithoutRef<typeof CommandPrimitive.Group> {}

export const CommandGroup = forwardRef<HTMLDivElement, CommandGroupProps>(
  function CommandGroup({ className, ...props }, ref) {
    return (
      <CommandPrimitive.Group
        ref={ref}
        className={cn("vds-command-group", className)}
        {...props}
      />
    );
  },
);

export interface CommandItemProps
  extends Omit<
    ComponentPropsWithoutRef<typeof CommandPrimitive.Item>,
    "children"
  > {
  leftSection?: ReactNode;
  rightSection?: ReactNode;
  /** Keyboard shortcut for this action (e.g. "mod+k"). Rendered visually via <Kbd>. */
  shortcut?: string;
  children?: ReactNode;
}

export const CommandItem = forwardRef<HTMLDivElement, CommandItemProps>(
  function CommandItem(
    {
      className,
      leftSection,
      rightSection,
      shortcut,
      children,
      ...props
    },
    ref,
  ) {
    const text = bidiText(children);
    return (
      <CommandPrimitive.Item
        ref={ref}
        className={cn("vds-command-item", className)}
        {...props}
      >
        {leftSection ? (
          <span className="vds-command-item-left" aria-hidden="true">
            {leftSection}
          </span>
        ) : null}
        <span className="vds-command-item-label vds-bidi">{text === children ? controlText(children) : <span className="vds-bidi">{text}</span>}</span>
        {rightSection ? (
          <span className="vds-command-item-right">{rightSection}</span>
        ) : null}
        {shortcut ? (
          <span className="vds-command-item-shortcut" aria-hidden="true">
            <KbdShortcut combo={shortcut} />
          </span>
        ) : null}
      </CommandPrimitive.Item>
    );
  },
);

export interface CommandEmptyProps
  extends ComponentPropsWithoutRef<typeof CommandPrimitive.Empty> {}

export const CommandEmpty = forwardRef<HTMLDivElement, CommandEmptyProps>(
  function CommandEmpty({ className, children, ...props }, ref) {
    return (
      <CommandPrimitive.Empty
        ref={ref}
        className={cn("vds-command-empty", className)}
        {...props}
      >
        {props.asChild ? children : controlText(children, "vds-bidi")}
      </CommandPrimitive.Empty>
    );
  },
);

export interface CommandLoadingProps
  extends ComponentPropsWithoutRef<typeof CommandPrimitive.Loading> {}

export const CommandLoading = forwardRef<HTMLDivElement, CommandLoadingProps>(
  function CommandLoading({ className, children, ...props }, ref) {
    return (
      <CommandPrimitive.Loading
        ref={ref}
        className={cn("vds-command-loading", className)}
        {...props}
      >
        {props.asChild ? children : controlText(children, "vds-bidi")}
      </CommandPrimitive.Loading>
    );
  },
);

export interface CommandSeparatorProps
  extends ComponentPropsWithoutRef<typeof CommandPrimitive.Separator> {}

export const CommandSeparator = forwardRef<
  HTMLDivElement,
  CommandSeparatorProps
>(function CommandSeparator({ className, ...props }, ref) {
  return (
    <CommandPrimitive.Separator
      ref={ref}
      className={cn("vds-command-separator", className)}
      {...props}
    />
  );
});

export interface CommandFooterProps extends ComponentPropsWithoutRef<"div"> {}

/** A quiet row under the results, for key hints or a link to more. It stays in place while the results scroll. */
export const CommandFooter = forwardRef<HTMLDivElement, CommandFooterProps>(
  function CommandFooter({ className, ...props }, ref) {
    return <div ref={ref} className={cn("vds-command-footer", className)} {...props} />;
  },
);
