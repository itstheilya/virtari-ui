import { useCallback, useEffect, useMemo, useRef, useState, type Ref } from "react";
import { Platform, ScrollView, StyleSheet, TextInput, type ScrollViewProps } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { useFormScope } from "@virtari-packages/native-fieldset";
import { useKeyboard } from "@virtari-packages/native-primitives";
import { composeHandlers, mergeRefs, useEvent, type ScrollViewRef } from "@virtari-packages/native-utils";
import { FormScrollContext } from "./context";

export interface FormScrollViewProps extends ScrollViewProps {
  ref?: Ref<ScrollViewRef>;
}

type Measured = { measureLayout?: (relativeTo: unknown, done: (x: number, y: number, width: number, height: number) => void, failed?: () => void) => void };
type Scroller = ScrollViewRef & { getInnerViewRef?: () => unknown; getInnerViewNode?: () => unknown };

/** How far to scroll so a box from `top` to `bottom` is inside a window of `visible` points at `offset`. Null when it already is. */
export function offsetToReveal(top: number, bottom: number, offset: number, visible: number): number | null {
  if (top < offset || bottom - top > visible) return top === offset ? null : Math.max(0, top);
  if (bottom > offset + visible) return bottom - visible;
  return null;
}

/**
 * The scroller for a screen with a form. It keeps the focused field above the
 * keyboard on iOS and Android, lets a press on a button land while the keyboard is
 * up, and gives the `Form` inside or around it a way to bring a field into view.
 */
export function FormScrollView({ contentContainerStyle, onScroll, onLayout, children, ref, ...props }: FormScrollViewProps) {
  const theme = useTheme();
  const scroller = useRef<Scroller>(null);
  const at = useRef(0);
  const height = useRef(0);
  // iOS moves its own inset with the keyboard. Elsewhere the covered part is measured, so a window the system already made smaller is not shrunk twice.
  const keyboard = useKeyboard(Platform.OS !== "ios");
  const top = keyboard?.top;
  const [covered, setCovered] = useState(0);
  const hidden = useRef(0);
  hidden.current = covered;

  const reveal = useEvent((node: unknown) => {
    const view = scroller.current;
    const inside = view?.getInnerViewRef?.() ?? view?.getInnerViewNode?.();
    const target = node as Measured | null;
    if (!view || !inside || typeof target?.measureLayout !== "function") return;
    const margin = theme.spacing.slotGap;
    target.measureLayout(inside, (_x, y, _width, tall) => {
      const next = offsetToReveal(y - margin, y + tall + margin, at.current, height.current - hidden.current);
      if (next !== null) view.scrollTo({ y: next, animated: true });
    }, () => undefined);
  });

  useEffect(() => {
    if (top === undefined) { setCovered(0); return; }
    let current = true;
    (scroller.current as unknown as { measureInWindow?: (done: (x: number, y: number, width: number, height: number) => void) => void } | null)
      ?.measureInWindow?.((_x, y, _width, tall) => { if (current) setCovered(Math.max(0, y + tall - top)); });
    return () => { current = false; };
  }, [top]);
  // Once the room is made, the field being typed in comes into it.
  useEffect(() => {
    if (!covered) return;
    const focused = TextInput.State.currentlyFocusedInput?.();
    if (focused) requestAnimationFrame(() => reveal(focused));
  }, [covered, reveal]);

  // Added to the padding the screen gave its content, not put in its place.
  const own = StyleSheet.flatten(contentContainerStyle);
  const below = [own?.paddingBottom, own?.paddingVertical, own?.padding].find((value) => typeof value === "number") as number | undefined;

  const scope = useFormScope();
  const offer = scope?.setScroller;
  useEffect(() => {
    offer?.(reveal);
    return () => offer?.(null);
  }, [offer, reveal]);
  const scroll = useMemo(() => ({ reveal }), [reveal]);
  const note = useCallback((event: { nativeEvent: { contentOffset: { y: number } } }) => { at.current = event.nativeEvent.contentOffset.y; }, []);

  return (
    <FormScrollContext.Provider value={scroll}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "none"}
        automaticallyAdjustKeyboardInsets
        scrollEventThrottle={16}
        {...props}
        ref={mergeRefs(scroller, ref)}
        onScroll={composeHandlers(onScroll, note)}
        onLayout={composeHandlers(onLayout, (event) => { height.current = event.nativeEvent.layout.height; })}
        contentContainerStyle={[contentContainerStyle, covered ? { paddingBottom: (below ?? 0) + covered } : null]}
      >
        {children}
      </ScrollView>
    </FormScrollContext.Provider>
  );
}
