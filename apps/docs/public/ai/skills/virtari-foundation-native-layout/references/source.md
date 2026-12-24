## native/packages/native-layout/src/index.ts

```tsx
export { Section, type SectionAlign, type SectionBackground, type SectionGap, type SectionGutter, type SectionPadding, type SectionProps, type SectionWidth } from "./Section";
export { Main, type MainProps } from "./Main";
export { Row, type RowAlign, type RowCols, type RowGap, type RowJustify, type RowMode, type RowProps } from "./Row";
export { Col, type ColAlign, type ColJustify, type ColProps, type ColSpan } from "./Col";
export { Container, type ContainerGutter, type ContainerProps, type ContainerWidth } from "./Container";
export { Stack, type StackGap, type StackProps } from "./Stack";
export { Cluster, type ClusterAlign, type ClusterGap, type ClusterJustify, type ClusterProps } from "./Cluster";
export { Grid, type GridGap, type GridProps } from "./Grid";
export { Sidebar, type SidebarGap, type SidebarProps, type SidebarSide } from "./Sidebar";
export { Center, type CenterGutter, type CenterMaxWidth, type CenterProps } from "./Center";

```

## native/packages/native-core/src/portal.tsx

```tsx
import {
  createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore,
  type ReactNode,
} from "react";
import { StyleSheet, View } from "react-native";
import type { ViewRef } from "@virtari-packages/native-utils";
import { ContentStyleContext } from "./text";
import { EnvironmentContext, directionProps, useEnvironment } from "./theme";

type Entry = { node: ReactNode; layer: number; order: number; modal: boolean };

interface Host {
  set(id: string, node: ReactNode, layer: number, modal: boolean): void;
  remove(id: string): void;
  subscribe(listener: () => void): () => void;
  snapshot(): ReadonlyArray<readonly [string, Entry]>;
  view: { current: ViewRef | null };
}
const HostContext = createContext<Host | null>(null);

function createHost(): Host {
  const entries = new Map<string, Entry>();
  const listeners = new Set<() => void>();
  let order = 0;
  let list: ReadonlyArray<readonly [string, Entry]> = [];
  const publish = () => {
    list = [...entries].sort(([, a], [, b]) => a.layer - b.layer || a.order - b.order);
    listeners.forEach((listener) => listener());
  };
  return {
    set(id, node, layer, modal) {
      entries.set(id, { node, layer, modal, order: entries.get(id)?.order ?? ++order });
      publish();
    },
    remove(id) {
      if (entries.delete(id)) publish();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    snapshot: () => list,
    view: { current: null },
  };
}

function Outlet({ host }: { host: Host }) {
  const entries = useSyncExternalStore(host.subscribe, host.snapshot, host.snapshot);
  const top = entries.findLastIndex(([, entry]) => entry.modal);
  return (
    <View ref={host.view} pointerEvents="box-none" style={StyleSheet.absoluteFill} collapsable={false}>
      {entries.map(([id, entry], index) => (
        <View
          key={id}
          pointerEvents="box-none"
          style={StyleSheet.absoluteFill}
          collapsable={false}
          // Screen readers stay inside the topmost modal layer.
          accessibilityViewIsModal={index === top}
          aria-hidden={index < top || undefined}
          importantForAccessibility={index < top ? "no-hide-descendants" : "auto"}
        >
          {entry.node}
        </View>
      ))}
    </View>
  );
}

function Content({ host, children }: { host: Host; children: ReactNode }) {
  const entries = useSyncExternalStore(host.subscribe, host.snapshot, host.snapshot);
  const covered = entries.some(([, entry]) => entry.modal);
  return (
    <View style={styles.fill} aria-hidden={covered || undefined} importantForAccessibility={covered ? "no-hide-descendants" : "auto"} accessibilityElementsHidden={covered}>
      {children}
    </View>
  );
}

/**
 * Where overlays are drawn: above `children`, in the same window. `VirtariProvider`
 * has one. Add another inside a screen that the system presents by itself, such
 * as a native modal route, so overlays opened there appear on top of it.
 */
export function PortalHost({ children }: { children?: ReactNode }) {
  const [host] = useState(createHost);
  return (
    <HostContext.Provider value={host}>
      <Content host={host}>{children}</Content>
      <Outlet host={host} />
    </HostContext.Provider>
  );
}

export interface PortalProps {
  children: ReactNode;
  /** Stacking order, from `theme.layer`. */
  layer?: number;
  /** Everything beneath is hidden from screen readers while it is mounted. */
  modal?: boolean;
}

/**
 * Draws children in the nearest `PortalHost`. Theme, direction and text style
 * come along. A component must provide its own contexts again inside.
 */
export function Portal({ children, layer = 0, modal = false }: PortalProps) {
  const host = useContext(HostContext);
  const environment = useEnvironment();
  const id = useId();
  const node = useMemo(() => (
    <EnvironmentContext.Provider value={environment}>
      <HostContext.Provider value={host}>
        <ContentStyleContext.Provider value={{}}>
          <View pointerEvents="box-none" {...directionProps(environment.direction)} style={[StyleSheet.absoluteFill, { direction: environment.direction }]}>
            {children}
          </View>
        </ContentStyleContext.Provider>
      </HostContext.Provider>
    </EnvironmentContext.Provider>
  ), [environment, host, children]);
  useEffect(() => { host?.set(id, node, layer, modal); }, [host, id, node, layer, modal]);
  useEffect(() => () => host?.remove(id), [host, id]);
  if (!host && process.env.NODE_ENV !== "production") throw new Error("Virtari overlays need <VirtariProvider> at the root of the app.");
  return null;
}

/** Window position of the host, which overlay coordinates are relative to. */
export function usePortalOrigin() {
  const host = useContext(HostContext);
  const latest = useRef(host);
  latest.current = host;
  return useCallback(() => new Promise<{ x: number; y: number; width: number; height: number }>((resolve) => {
    const view = latest.current?.view.current;
    if (!view) resolve({ x: 0, y: 0, width: 0, height: 0 });
    else view.measureInWindow((x, y, width, height) => resolve({ x, y, width, height }));
  }), []);
}

const styles = StyleSheet.create({ fill: { flex: 1 } });

```