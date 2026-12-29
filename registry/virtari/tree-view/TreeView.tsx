import { bidiText } from "../../lib/utils/bidiText";
import { cn } from "../../lib/utils/cn";
import { prefersReducedMotion } from "../../lib/utils/spring";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import {
  Children,
  useState,
  useCallback,
  useEffect,
  useId,
  useRef,
  type Ref,
  type HTMLAttributes,
  type ReactNode,
  type KeyboardEvent,
} from "react";
import { TreeViewContext, useTreeViewContext, type TreeSelectionMode } from "./context";

export type { TreeSelectionMode };

const ENABLED_ITEMS = '[role="treeitem"]:not([aria-disabled="true"])';

function enabledItems(tree: Element | null | undefined) {
  // A closing branch stays mounted until its exit ends; its items are already out of reach.
  return Array.from(tree?.querySelectorAll<HTMLElement>(ENABLED_ITEMS) ?? []).filter(
    (item) => !item.closest('.vds-tree-view-branch[data-state="closed"]'),
  );
}

/* ── TreeView ── */

export interface TreeViewProps extends Omit<HTMLAttributes<HTMLUListElement>, "onChange"> {
  selectionMode?: TreeSelectionMode;
  defaultExpandedIds?: string[];
  expandedIds?: string[];
  onExpandedChange?: (ids: string[]) => void;
  defaultSelectedIds?: string[];
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  ref?: Ref<HTMLUListElement>;
}

export function TreeView({
  selectionMode = "none",
  defaultExpandedIds = [],
  expandedIds: controlledExpanded,
  onExpandedChange,
  defaultSelectedIds = [],
  selectedIds: controlledSelected,
  onSelectionChange,
  className,
  children,
  ref,
  ...props
}: TreeViewProps) {
  const [internalExpanded, setInternalExpanded] = useState<Set<string>>(
    () => new Set(defaultExpandedIds)
  );
  const [internalSelected, setInternalSelected] = useState<Set<string>>(
    () => new Set(defaultSelectedIds)
  );

  const expandedIds = controlledExpanded
    ? new Set(controlledExpanded)
    : internalExpanded;

  const selectedIds = controlledSelected
    ? new Set(controlledSelected)
    : internalSelected;

  const toggleExpand = useCallback(
    (id: string) => {
      const next = new Set(expandedIds);
      next.has(id) ? next.delete(id) : next.add(id);
      if (!controlledExpanded) setInternalExpanded(next);
      onExpandedChange?.([...next]);
    },
    [expandedIds, controlledExpanded, onExpandedChange]
  );

  const toggleSelect = useCallback(
    (id: string) => {
      if (selectionMode === "none") return;
      let next: Set<string>;
      if (selectionMode === "single") {
        next = selectedIds.has(id) ? new Set() : new Set([id]);
      } else {
        next = new Set(selectedIds);
        next.has(id) ? next.delete(id) : next.add(id);
      }
      if (!controlledSelected) setInternalSelected(next);
      onSelectionChange?.([...next]);
    },
    [selectedIds, selectionMode, controlledSelected, onSelectionChange]
  );

  const treeRef = useRef<HTMLUListElement>(null);
  const mergedRef = useComposedRefs(treeRef, ref);
  const [tabStopId, setTabStopId] = useState<string>();

  // Keep exactly one enabled row in the tab order as rows come and go.
  useEffect(() => {
    const tree = treeRef.current;
    if (!tree) return;
    const update = () => {
      const items = enabledItems(tree);
      setTabStopId((current) => {
        if (items.some((item) => item.dataset.treeId === current)) return current;
        const next =
          items.find((item) => item.getAttribute("aria-selected") === "true") ?? items[0];
        return next?.dataset.treeId;
      });
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(tree, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-disabled", "data-tree-id"],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <TreeViewContext
      value={{
        expandedIds,
        selectedIds,
        selectionMode,
        toggleExpand,
        toggleSelect,
        tabStopId,
        setTabStopId,
        level: 0,
      }}
    >
      <ul
        ref={mergedRef}
        role="tree"
        className={cn("vds-tree-view", className)}
        aria-multiselectable={selectionMode === "multiple" || undefined}
        {...props}
      >
        {children}
      </ul>
    </TreeViewContext>
  );
}

/* ── TreeViewGroup ── */

export interface TreeViewGroupProps extends HTMLAttributes<HTMLUListElement> {
  ref?: Ref<HTMLUListElement>;
}

export function TreeViewGroup({ className, children, ref, ...props }: TreeViewGroupProps) {
  const { level } = useTreeViewContext();
  return (
    <TreeViewContext value={{ ...useTreeViewContext(), level: level + 1 }}>
      <ul ref={ref} role="group" className={cn("vds-tree-view-group", className)} {...props}>
        {children}
      </ul>
    </TreeViewContext>
  );
}

/* ── TreeBranch ── keeps a closing branch mounted until it has shut ── */

/** Matches the closing time in TreeView.css. */
/** Matches `--vds-spring-quick-duration`. */
const CLOSE_MS = 190;

function TreeBranch({ open, children }: { open: boolean; children: ReactNode }) {
  const [mounted, setMounted] = useState(open);
  // Open from the start: shown as it is, without an entrance.
  const [still, setStill] = useState(open);
  if (open && !mounted) setMounted(true);
  if (!open && still) setStill(false);

  useEffect(() => {
    if (open) return;
    const timer = setTimeout(() => setMounted(false), prefersReducedMotion() ? 0 : CLOSE_MS);
    return () => clearTimeout(timer);
  }, [open]);

  if (!open && !mounted) return null;
  return (
    <div
      className="vds-tree-view-branch"
      data-state={open ? "open" : "closed"}
      data-still={still || undefined}
    >
      <ul role="group" className="vds-tree-view-group">
        {children}
      </ul>
    </div>
  );
}

/* ── TreeViewItem ── */

export interface TreeViewItemProps extends HTMLAttributes<HTMLLIElement> {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  ref?: Ref<HTMLLIElement>;
}

export function TreeViewItem({
  id,
  label,
  icon,
  disabled = false,
  className,
  children,
  onFocus,
  onKeyDown,
  ref,
  ...props
}: TreeViewItemProps) {
  const context = useTreeViewContext();
  const {
    expandedIds,
    selectedIds,
    selectionMode,
    toggleExpand,
    toggleSelect,
    tabStopId,
    setTabStopId,
    level,
  } = context;
  const isExpanded = expandedIds.has(id);
  const isSelected = selectedIds.has(id);
  const hasChildren = Children.toArray(children).length > 0;
  const labelId = useId();

  const handleKeyDown = (e: KeyboardEvent<HTMLLIElement>) => {
    onKeyDown?.(e);
    // Nested rows and controls inside a label handle their own keys.
    if (e.defaultPrevented || e.target !== e.currentTarget || disabled) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const row = e.currentTarget;
    const rtl = getComputedStyle(row).direction === "rtl";
    const items = enabledItems(row.closest('[role="tree"]'));
    const index = items.indexOf(row);

    switch (e.key) {
      case "Enter":
      case " ":
        if (selectionMode !== "none") toggleSelect(id);
        else if (hasChildren) toggleExpand(id);
        break;
      case "ArrowDown":
        items[index + 1]?.focus();
        break;
      case "ArrowUp":
        items[index - 1]?.focus();
        break;
      case "Home":
        items[0]?.focus();
        break;
      case "End":
        items[items.length - 1]?.focus();
        break;
      case rtl ? "ArrowLeft" : "ArrowRight":
        if (hasChildren && !isExpanded) toggleExpand(id);
        else if (hasChildren) row.querySelector<HTMLElement>(ENABLED_ITEMS)?.focus();
        break;
      case rtl ? "ArrowRight" : "ArrowLeft":
        if (hasChildren && isExpanded) toggleExpand(id);
        else row.parentElement?.closest<HTMLElement>(ENABLED_ITEMS)?.focus();
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  return (
    <li
      ref={ref}
      role="treeitem"
      aria-expanded={hasChildren ? isExpanded : undefined}
      aria-selected={selectionMode !== "none" ? isSelected : undefined}
      aria-disabled={disabled || undefined}
      // Without this the name of an open branch would include all its children.
      aria-labelledby={props["aria-label"] ? undefined : labelId}
      data-level={level}
      data-tree-id={id}
      tabIndex={disabled ? undefined : tabStopId === id ? 0 : -1}
      className={cn("vds-tree-view-item", className)}
      {...props}
      onFocus={(e) => {
        onFocus?.(e);
        if (e.target === e.currentTarget) setTabStopId(id);
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        className="vds-tree-view-row"
        onClick={() => {
          if (disabled) return;
          if (selectionMode !== "none") toggleSelect(id);
          if (hasChildren) toggleExpand(id);
        }}
        style={{ paddingInlineStart: `calc(${level} * var(--tree-indent-size))` }}
      >
        {hasChildren ? (
          <span
            className="vds-tree-view-toggle"
            aria-hidden="true"
            data-expanded={isExpanded || undefined}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </span>
        ) : (
          <span className="vds-tree-view-toggle-placeholder" aria-hidden="true" />
        )}
        {icon && (
          <span className="vds-tree-view-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span id={labelId} dir={props.dir ?? "auto"} className="vds-tree-view-label vds-bidi">{bidiText(label)}</span>
      </div>
      {hasChildren && (
        <TreeViewContext value={{ ...context, level: level + 1 }}>
          <TreeBranch open={isExpanded}>{children}</TreeBranch>
        </TreeViewContext>
      )}
    </li>
  );
}
