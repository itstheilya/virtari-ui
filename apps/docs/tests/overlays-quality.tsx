import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Slot } from "@virtari-packages/primitives/slot";
import * as SelectPrimitive from "@virtari-packages/primitives/select";
import * as SliderPrimitive from "@virtari-packages/primitives/slider";
import * as TabsPrimitive from "@virtari-packages/primitives/tabs";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@virtari-packages/react-dialog";
import { Drawer, DrawerBody, DrawerContent, DrawerTitle, DrawerTrigger } from "@virtari-packages/react-drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@virtari-packages/react-dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@virtari-packages/react-popover";
import { Toaster, toast, toastStore } from "@virtari-packages/react-toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@virtari-packages/react-tooltip";
import { useHotkey } from "@virtari-packages/utils";
import "@virtari-packages/tokens";
import "@virtari-packages/core";
import "@virtari-packages/react-dialog/styles";
import "@virtari-packages/react-drawer/styles";
import "@virtari-packages/react-dropdown-menu/styles";
import "@virtari-packages/react-popover/styles";
import "@virtari-packages/react-toast/styles";
import "@virtari-packages/react-tooltip/styles";

const wait = (ms = 80) => new Promise(resolve => setTimeout(resolve, ms));
const byId = (id: string) => document.getElementById(id)!;
const key = (target: Element, name: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
};
const resolves = (el: Element | null, attr: string) => {
  const ids = el?.getAttribute(attr)?.split(/\s+/) ?? [];
  return ids.length > 0 && ids.every(id => document.getElementById(id));
};

const control: Record<string, (value: never) => void> = {};

function NestedLayers() {
  const [open, setOpen] = useState(false);
  control.nested = setOpen as never;
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogContent id="nested-dialog"><DialogTitle>Nested</DialogTitle>
      <DropdownMenu open={open} onOpenChange={() => {}}><DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuContent><DropdownMenuItem>Item</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
    </DialogContent>
  </Dialog>;
}

function Triggerless({ drawer = false }: { drawer?: boolean }) {
  const [open, setOpen] = useState(false);
  control.triggerless = setOpen as never;
  return <><button id="opener">Opened by state</button>
    {drawer
      ? <Drawer open={open} onOpenChange={setOpen}><DrawerContent><DrawerTitle>By state</DrawerTitle><DrawerBody><input id="by-state" aria-label="Field" /></DrawerBody></DrawerContent></Drawer>
      : <Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogTitle>By state</DialogTitle><input id="by-state" aria-label="Field" /></DialogContent></Dialog>}</>;
}

function References() {
  return <Dialog><DialogTrigger id="ref-dialog">Open</DialogTrigger>
    <DialogContent><DialogTitle>No description</DialogTitle>
      <TabsPrimitive.Root><TabsPrimitive.List>
        <TabsPrimitive.Trigger id="first-tab" value="one">One</TabsPrimitive.Trigger>
        <TabsPrimitive.Trigger value="two">Two</TabsPrimitive.Trigger></TabsPrimitive.List></TabsPrimitive.Root>
      <input id="ref-input" aria-label="Name" />
      <Popover><PopoverTrigger id="ref-popover">More</PopoverTrigger>
        <PopoverContent><div id="scroller" style={{ height: 60, overflow: "auto" }}><div id="tall" style={{ height: 600 }}>List</div></div></PopoverContent></Popover>
    </DialogContent></Dialog>;
}

function TabReferences() {
  return <>
    <TabsPrimitive.Root defaultValue="All items"><TabsPrimitive.List><TabsPrimitive.Trigger id="spaced-tab-wrap" value="All items" asChild><button data-tab="spaced">All</button></TabsPrimitive.Trigger></TabsPrimitive.List></TabsPrimitive.Root>
    <TabsPrimitive.Root defaultValue="All items"><TabsPrimitive.List><TabsPrimitive.Trigger data-tab="paneled" value="All items">All</TabsPrimitive.Trigger></TabsPrimitive.List>
      <TabsPrimitive.Content data-panel value="All items">Panel</TabsPrimitive.Content></TabsPrimitive.Root>
  </>;
}

function MinimizingDrawer() {
  const [state, setState] = useState<string | null>("full");
  control.drawer = setState as never;
  return <Drawer defaultOpen scaleBackground minimizedState={{ id: "mini", size: 0.3 }} openStates={[{ id: "full", size: 1 }]} activeOpenState={state} onActiveOpenStateChange={setState}>
    <DrawerContent><DrawerTitle>Draft</DrawerTitle><DrawerBody style={{ height: 300 }}><input id="draft" aria-label="Draft" /></DrawerBody></DrawerContent></Drawer>;
}

const forwarded = () => {};
const refCalls: Array<Element | null> = [];
const stableRef = (node: Element | null) => { refCalls.push(node); };
function SlotRefs() {
  const [count, setCount] = useState(0);
  control.slot = setCount as never;
  return <Slot data-count={count} ref={forwarded}><button ref={stableRef}>Slotted</button></Slot>;
}

const resets: unknown[] = [];
function ResettableForm() {
  return <form id="reset-form" onReset={event => { if (event.currentTarget.dataset.block) event.preventDefault(); }}>
    <SelectPrimitive.Root name="plan" onValueChange={value => resets.push(value)}><SelectPrimitive.Trigger id="plan"><SelectPrimitive.Value placeholder="None" /></SelectPrimitive.Trigger>
      <SelectPrimitive.Portal><SelectPrimitive.Content><SelectPrimitive.Viewport><SelectPrimitive.Item id="plan-pro" value="pro"><SelectPrimitive.ItemText>Pro</SelectPrimitive.ItemText></SelectPrimitive.Item></SelectPrimitive.Viewport></SelectPrimitive.Content></SelectPrimitive.Portal></SelectPrimitive.Root>
    <SliderPrimitive.Root name="volume" defaultValue={[30]}><SliderPrimitive.Track><SliderPrimitive.Range /></SliderPrimitive.Track><SliderPrimitive.Thumb id="volume" aria-label="Volume" /></SliderPrimitive.Root>
    <SelectPrimitive.Root name="empty" value=""><SelectPrimitive.Trigger><SelectPrimitive.Value placeholder="None" /></SelectPrimitive.Trigger>
      <SelectPrimitive.Portal><SelectPrimitive.Content><SelectPrimitive.Viewport><SelectPrimitive.Item value="first"><SelectPrimitive.ItemText>First</SelectPrimitive.ItemText></SelectPrimitive.Item></SelectPrimitive.Viewport></SelectPrimitive.Content></SelectPrimitive.Portal></SelectPrimitive.Root>
    <button id="reset" type="reset">Reset</button></form>;
}

const hotkeys: string[] = [];
function Hotkeys() {
  useHotkey("?", () => hotkeys.push("?"));
  useHotkey("shift+1", () => hotkeys.push("shift+1"));
  useHotkey("esc", () => hotkeys.push("esc"));
  useHotkey("ctrl+j", () => hotkeys.push("ctrl+j"));
  return null;
}

function App() {
  const [report, setReport] = useState("Ready.");
  const [running, setRunning] = useState(false);
  async function run() {
    setRunning(true);
    const lines: string[] = [];
    const check = (ok: boolean, label: string) => lines.push(`${ok ? "PASS" : "FAIL"} ${label}`);
    const root = createRoot(byId("harness"));
    const errors: string[] = [];
    const onError = (event: ErrorEvent) => errors.push(event.message);
    window.addEventListener("error", onError);
    const show = async (node: ReactNode, ms?: number) => { flushSync(() => root.render(<div key={Math.random()}>{node}</div>)); await wait(ms); };
    const section = async (body: () => Promise<void>) => {
      try { await body(); } catch (error) { lines.push(`FAIL ${String(error)}`); toast.dismiss(); }
    };
    const set = (name: string, value: unknown) => flushSync(() => control[name](value as never));
    try {
      await section(async () => {
        await show(<NestedLayers />); set("nested", true); await wait(200);
        check(document.body.style.pointerEvents === "none", "Nested modal layers block the page");
        set("nested", false); await wait(700);
        check(!document.querySelector('[role="dialog"]') && document.body.style.pointerEvents === "", "Closing nested modal layers together releases the page");
      });
      await section(async () => {
        await show(<References />);
        const trigger = byId("ref-dialog");
        check(!trigger.hasAttribute("aria-controls"), "Closed dialog trigger has no dangling aria-controls");
        trigger.focus(); trigger.click(); await wait(250);
        const content = document.querySelector('[role="dialog"]')!;
        check(resolves(trigger, "aria-controls"), "Open dialog trigger controls its dialog");
        check(resolves(content, "aria-labelledby") && !content.hasAttribute("aria-describedby"), "Dialog without a description has no dangling aria-describedby");
        check(document.activeElement?.id === "first-tab", "Dialog initial focus reaches a leading roving group");
        byId("ref-popover").click(); await wait(200);
        check(document.querySelector(".vds-popover-content")?.getAttribute("aria-label") === "More", "Popover dialog takes its trigger's name");
        const wheel = new WheelEvent("wheel", { deltaY: 40, bubbles: true, cancelable: true });
        byId("tall").dispatchEvent(wheel);
        check(!wheel.defaultPrevented, "A popover inside a modal dialog can scroll");
        const outside = new WheelEvent("wheel", { deltaY: 40, bubbles: true, cancelable: true });
        byId("harness").dispatchEvent(outside);
        check(outside.defaultPrevented, "The page behind a modal dialog stays locked");
        key(document.activeElement!, "Escape"); await wait(250);
        check(!document.querySelector('[id="scroller"]') && content.isConnected, "Escape closes only the top layer");
        byId("ref-input").focus(); key(byId("ref-input"), "Escape", { isComposing: true }); await wait(300);
        check(content.isConnected, "Escape during text composition keeps the dialog open");
        key(byId("ref-input"), "Escape"); await wait(500);
        check(!content.isConnected && document.activeElement === trigger, "Escape closes the dialog and restores focus");
      });
      for (const drawer of [false, true]) await section(async () => {
        const name = drawer ? "Drawer" : "Dialog";
        await show(<Triggerless drawer={drawer} />);
        byId("opener").focus(); set("triggerless", true); await wait(700);
        check(!!document.activeElement?.closest('[role="dialog"]'), `${name} opened by state takes focus`);
        key(document.activeElement!, "Escape"); await wait(900);
        check(!document.querySelector('[role="dialog"]') && document.activeElement === byId("opener"), `${name} without a trigger returns focus to the element that opened it`);
      });
      await section(async () => {
        await show(<TabReferences />);
        check(!document.querySelector('[data-tab="spaced"]')!.hasAttribute("aria-controls"), "Tabs without panels omit aria-controls");
        check(resolves(document.querySelector('[data-tab="paneled"]'), "aria-controls") && resolves(document.querySelector("[data-panel]"), "aria-labelledby"), "Tab and panel references survive spaces in values");
      });
      await section(async () => {
        const wrapper = byId("background");
        await show(<MinimizingDrawer />, 700);
        const draft = byId("draft") as HTMLInputElement;
        draft.value = "Unsaved"; draft.focus();
        check(wrapper.style.transform !== "", "Open drawer scales the background");
        const [originX, originY] = wrapper.style.transformOrigin.split(" ").map(parseFloat);
        check(Math.abs(originX - (document.documentElement.clientWidth / 2 - wrapper.offsetLeft)) < 1 && Math.abs(originY - (window.scrollY - wrapper.offsetTop)) < 1, `Background scales around the viewport edge, not the wrapper's own top (${wrapper.style.transformOrigin})`);
        check(getComputedStyle(wrapper).overflow === "clip", "Drawer wrapper clips without becoming a scroll container");
        set("drawer", "mini"); await wait(700);
        check((byId("draft") as HTMLInputElement) === draft && draft.value === "Unsaved", "Minimizing a drawer keeps its fields mounted");
        check(document.body.style.pointerEvents === "", "Minimized drawer releases the page");
        set("drawer", "full"); await wait(700);
        check(byId("draft") === draft && document.body.style.pointerEvents === "none", "Restoring a drawer keeps fields and becomes modal again");
        await show(null, 200);
        check(wrapper.style.transform === "" && document.body.style.pointerEvents === "", "Unmounting an open drawer restores the background");
      });
      await section(async () => {
        await show(<SlotRefs />); refCalls.length = 0; set("slot", 1); await wait();
        check(refCalls.length === 0, "Slot keeps a stable child ref attached across renders");
      });
      await section(async () => {
        await show(<DropdownMenu defaultOpen><DropdownMenuTrigger>Menu</DropdownMenuTrigger><DropdownMenuContent>
          <DropdownMenuItem asChild><div><input id="menu-input" aria-label="Rename" /></div></DropdownMenuItem></DropdownMenuContent></DropdownMenu>, 200);
        byId("menu-input").focus();
        check(!key(byId("menu-input"), " ").defaultPrevented && !!document.getElementById("menu-input"), "Space typed in a field inside a menu item is not swallowed");
      });
      await section(async () => {
        await show(<TooltipProvider><Tooltip defaultOpen><TooltipTrigger>Hint</TooltipTrigger><TooltipContent>Tip</TooltipContent></Tooltip></TooltipProvider>, 200);
        window.dispatchEvent(new Event("scroll")); await wait();
        check(errors.length === 0, `Window scroll with an open tooltip does not throw ${errors.join()}`);
      });
      await section(async () => {
        await show(<ResettableForm />);
        const form = byId("reset-form") as HTMLFormElement;
        const data = () => `${new FormData(form).get("plan")}|${new FormData(form).get("volume")}|${byId("plan").textContent}`;
        byId("plan").focus(); key(byId("plan"), "Enter"); await wait(150);
        byId("plan-pro").focus(); key(byId("plan-pro"), "Enter"); await wait(150);
        byId("volume").focus(); key(byId("volume"), "ArrowRight"); await wait();
        check(data() === "pro|31|Pro", `Select and slider submit their values (${data()})`);
        check(new FormData(form).get("empty") === "", "An empty select does not submit its first item");
        form.dataset.block = "1"; byId("reset").focus(); byId("reset").click(); await wait();
        check(data() === "pro|31|Pro", "Cancelled reset keeps values");
        delete form.dataset.block; byId("reset").click(); await wait();
        check(data() === "|30|None" && resets.at(-1) === "" && document.activeElement?.id === "reset", `Form reset restores select and slider defaults without moving focus (${data()})`);
      });
      await section(async () => {
        await show(<Hotkeys />);
        key(document.body, "?", { shiftKey: true, code: "Slash" }); key(document.body, "Escape");
        key(document.body, "!", { shiftKey: true, code: "Digit1" });
        key(document.body, "ت", { ctrlKey: true, code: "KeyJ" });
        check(hotkeys.includes("?") && hotkeys.includes("shift+1") && hotkeys.includes("esc") && hotkeys.includes("ctrl+j"), `Shifted symbols, aliases and Persian layouts match hotkeys (${hotkeys.join(" ")})`);
      });
      await section(async () => {
        const ids = () => toastStore.getSnapshot().map(item => item.id).join();
        await show(<><Toaster duration={60000} /><References /></>);
        flushSync(() => { toast({ id: "a", title: "A" }); toast({ id: "b", title: "B" }); }); await wait(300);
        byId("ref-dialog").click(); await wait(250);
        key(byId("ref-input"), "Escape"); await wait(600);
        check(!document.querySelector('[role="dialog"]') && ids() === "a,b", `Escape that closes a dialog keeps toasts (${ids()})`);
        key(document.body, "Escape"); await wait(600);
        check(ids() === "a", `Escape dismisses only the newest toast (${ids()})`);
        flushSync(() => { toast.dismiss(); toast({ id: "locked", title: "Locked", dismissible: false }); }); await wait(300);
        key(document.body, "Escape"); await wait(600);
        check(ids() === "locked" && !!document.querySelector(".vds-toast"), "Escape keeps a non-dismissible toast");
        toast.dismiss(); await wait(1000);
        const style = document.createElement("style"); style.textContent = ".vds-toast { animation: none !important }"; document.head.append(style);
        flushSync(() => { toast({ id: "still", title: "Still", duration: 100 }); }); await wait(700); style.remove();
        check(ids() === "", `Expired toast leaves the store without an exit animation (${ids()})`);
        await toast.promise(() => { throw new Error("sync"); }, { loading: "Saving", success: "Saved", error: "Failed" }).catch(() => {});
        check(toastStore.getSnapshot()[0]?.type === "error", "A promise factory that throws settles its loading toast");
        toast.dismiss();
      });
    } finally { window.removeEventListener("error", onError); flushSync(() => root.unmount()); setReport(`${lines.filter(line => line.startsWith("PASS")).length}/${lines.length} passed\n${lines.join("\n")}`); setRunning(false); }
  }
  return <main style={{ padding: 32 }}><h1>Overlay behavior checks</h1><div id="background" data-vds-drawer-wrapper="">Background</div><button onClick={run} disabled={running}>Run overlay checks</button><pre id="results">{report}</pre></main>;
}
createRoot(byId("root")).render(<App />);
