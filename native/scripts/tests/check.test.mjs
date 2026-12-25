import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { RULES, checkSources, runCheck } from "../virtari-native-check.mjs";
import { native, ts } from "../lib/packages.mjs";

const inventory = [path.join(native, "packages/native-tokens/src")];
const checker = path.join(native, "scripts/virtari-native-check.mjs");

function project(t, files) {
  const cwd = mkdtempSync(path.join(native, "scripts/.tmp-check-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const [name, content] of Object.entries({ "package.json": '{"name":"fixture","private":true}', ...files })) {
    mkdirSync(path.dirname(path.join(cwd, name)), { recursive: true });
    writeFileSync(path.join(cwd, name), content);
  }
  return cwd;
}
const rulesOf = (result) => [...new Set(result.findings.map((finding) => finding.rule))].sort();
const style = (body) => `import { View } from "react-native";\nimport { useTheme } from "@virtari-packages/native-core";\nexport const A = () => { const theme = useTheme(); return <View style={{ ${body} }} />; };\n`;
const jsx = (imports, body) => `${imports}\nexport const A = () => ${body};\n`;
const RN = (names) => `import { ${names} } from "react-native";`;
const UI = (names, from) => `import { ${names} } from "@virtari-packages/native-${from}";`;
const REANIMATED = 'import { withTiming, withSpring, withRepeat, withDelay, Easing, useAnimatedStyle } from "react-native-reanimated";\n';

/* For each rule: code that breaks only it, and the correct form of the same thing. */
const SAMPLES = {
  VDN001: { bad: [style('backgroundColor: "#ff0000"'), style('color: "tomato"'), jsx(UI("Icon", "icons"), '<Icon icon={X} color="red" />'), 'export const ink = "#1a2b3c";', jsx(RN("PlatformColor, View"), '<View style={{ backgroundColor: PlatformColor("label") }} />')], good: [style("backgroundColor: theme.color.surfaceContainer"), style('backgroundColor: "transparent"'), 'const anchor = "#abc"; const order = "#1042";'] },
  VDN002: { bad: [style("padding: 13"), style("gap: wide ? 8 : 0"), style("borderBottomWidth: 3"), style("paddingBottom: insets.bottom + 16"), style("gap: theme.space[4] * 1.37"), "import { View } from \"react-native\";\nconst GAP = 12;\nexport const A = () => <View style={{ gap: GAP }} />;"], good: [style("padding: theme.space[4], margin: 0, borderWidth: 1"), style("paddingBottom: insets.bottom + theme.spacing.slotGap"), style("gap: theme.space[4] * 2, paddingTop: theme.space[4] - 1")] },
  VDN003: { bad: [style("width: 320"), style("minHeight: big ? 72 : 44"), jsx(UI("Icon", "icons"), "<Icon icon={X} size={18} />")], good: [style('width: "100%", minHeight: theme.size.md, flex: 1, maxWidth: theme.layout.containerWidthSm')] },
  VDN004: { bad: [style("borderRadius: 8"), style("borderTopStartRadius: 9999"), jsx(UI("Surface", "core"), "<Surface radius={12} />")], good: [style("borderRadius: theme.radius.card, borderTopEndRadius: 0")] },
  VDN005: { bad: [style('boxShadow: "0 2px 4px rgba(0, 0, 0, 0.2)"'), style("elevation: 4"), style("shadowOffset: { width: 0, height: 2 }")], good: [style("boxShadow: theme.elevation.raised")] },
  VDN006: { bad: [style("fontSize: 14"), style('fontWeight: "600"'), style("...theme.type(15)")], good: [style('...theme.type("sm", "medium")'), style("fontSize: theme.fontSize.sm, letterSpacing: 0")] },
  VDN007: { bad: [style("zIndex: 999")], good: [style("zIndex: 1"), style("zIndex: theme.layer.sticky")] },
  VDN008: { bad: [`${REANIMATED}export const f = () => withTiming(1, { duration: 200 });`, `${REANIMATED}export const f = () => withSpring(1, { stiffness: 200, damping: 20 });`, `${REANIMATED}export const f = () => withSpring(1);`, `${REANIMATED}export const f = (x) => withRepeat(x, -1);`, `${REANIMATED}export const f = (x) => withDelay(120, x);`, 'import { fadeTo } from "@virtari-packages/native-utils";\nexport const f = () => fadeTo(1, 220);', `${RN("Animated")}\nexport const f = (v) => Animated.timing(v, { toValue: 1, duration: 200, useNativeDriver: true });`, 'import Animated, { FadeIn } from "react-native-reanimated";\nexport const e = FadeIn.duration(300);'], good: ['import { fadeTo, springTo } from "@virtari-packages/native-utils";\nexport const f = (reduced) => [fadeTo(1, "fast"), springTo(1, "settle", reduced)];'] },
  VDN010: { bad: [style("color: theme.color.textMute"), style("gap: theme.space[13]"), 'import { useTheme } from "@virtari-packages/native-core";\nexport const f = () => { const { color: { foo } } = useTheme(); return foo; };', 'import { createStyles } from "@virtari-packages/native-core";\nexport const s = createStyles((t) => ({ a: { padding: t.spacing.cardGap } }));', 'import { springTo } from "@virtari-packages/native-utils";\nexport const f = () => springTo(1, "bouncy");', jsx(UI("VirtariProvider", "core"), '<VirtariProvider colors={{ brand: "#123456" }} />')], good: [style("color: theme.color.textMuted, gap: theme.space[2.5]"), jsx(UI("VirtariProvider", "core"), '<VirtariProvider colors={{ light: { primarySolid: "#123456" }, dark: { onPrimary: "#ffffff" } }} />'), "export const f = (color) => color.anything + theme.color.nothing;"] },
  VDN014: { bad: [`${RN("useWindowDimensions")}\nexport const f = () => { const { width } = useWindowDimensions(); return width > 700; };`], good: [`${RN("useWindowDimensions")}\nexport const f = (theme, size) => { const { width } = useWindowDimensions(); return width >= theme.breakpoint.md || size.width > 700; };`] },
  VDN015: { bad: [style("backgroundColor: theme.palette.primary[9]"), style("color: theme.color.sky11"), style("color: theme.color.primary500")], good: [style("backgroundColor: theme.color.primaryBg, borderColor: theme.color.chart4")] },
  VDN020: { bad: [style("marginLeft: theme.space[2]"), style("right: 0"), style('textAlign: "right"'), style("borderTopLeftRadius: theme.radius.card")], good: [style("marginStart: theme.space[2], end: 0")] },
  VDN021: { bad: [style('position: "absolute"'), jsx(RN("StyleSheet, View"), "<View style={StyleSheet.absoluteFill} />"), 'import { StyleSheet } from "react-native";\nexport const s = StyleSheet.create({ dot: { position: "absolute" } });'], good: [style('position: "relative"')] },
  VDN022: { bad: [style("marginTop: -theme.space[2]"), style("start: theme.space[2] * -1"), style("transform: [{ translateX: 4 }]")], good: [style("marginTop: 0, transform: [{ scale: 1.02 }]"), `${REANIMATED}export const f = (x) => useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));`] },
  VDN025: { bad: [jsx(`${UI("ThemeScope", "core")}\n${UI("Card", "card")}`, '<ThemeScope surfaceStyle={glass}><Card>Plan</Card></ThemeScope>')], good: [jsx(`${UI("ThemeScope", "core")}\n${UI("Main", "layout")}`, '<ThemeScope surfaceStyle={glass}><Main /></ThemeScope>')] },
  VDN026: { bad: ['import { BlurView } from "expo-blur";\nexport const A = BlurView;', 'import { GlassView } from "expo-glass-effect";\nexport const A = GlassView;'], good: ['import { glass } from "@virtari-packages/native-surface-glass";\nexport const A = glass;'] },
  VDN027: { bad: [jsx(`${UI("Stack", "layout")}\n${UI("SegmentedControl", "segmented-control")}`, '<Stack><SegmentedControl accessibilityLabel="Group" /><SegmentedControl accessibilityLabel="Item" /></Stack>'), jsx(`${UI("Tabs, TabsList, TabsContent", "tabs")}\n${UI("SegmentedControl", "segmented-control")}`, '<Tabs><TabsList /><TabsContent value="a"><SegmentedControl accessibilityLabel="Item" /></TabsContent></Tabs>')], good: [jsx(`${UI("Cluster", "layout")}\n${UI("SegmentedControl", "segmented-control")}`, '<Cluster><SegmentedControl accessibilityLabel="Period" /><SegmentedControl accessibilityLabel="View" /></Cluster>')] },
  VDN030: { bad: [...["Text", "TextInput", "Pressable", "TouchableOpacity", "Switch", "Modal", "Button", "ActivityIndicator"].map((name) => jsx(RN(name), `<${name} />`)), jsx(RN("Text as RNText"), "<RNText>Hi</RNText>"), 'import * as RN from "react-native";\nexport const A = () => <RN.Pressable />;', `${RN("Alert")}\nexport const f = () => Alert.alert("Sure?");`, jsx(UI("Text", "text"), "<Text onPress={go}>More</Text>"), jsx(RN("View"), '<View accessibilityRole="button" />')], good: [jsx(UI("Text", "text"), '<Text accessibilityRole="link" onPress={go}>Terms</Text>'), jsx(`${UI("Switch", "switch")}\n${UI("Alert", "alert")}`, '<><Switch accessibilityLabel="Wi-Fi" /><Alert /></>'), jsx(RN("ScrollView, FlatList, Image"), "<ScrollView><FlatList /><Image /></ScrollView>")] },
  VDN031: { bad: [UI("Button", "button")], good: ['import { Button } from "./virtari/components/button";'], files: { "virtari.json": '{"target":"src/virtari"}' } },
  VDN032: { bad: [jsx(UI("Input", "input"), '<Input placeholder="Email" />'), jsx(`${UI("Button", "button")}\n${UI("Icon", "icons")}`, "<Button><Icon icon={X} /></Button>"), jsx(UI("Button", "button"), "<Button iconOnly>{glyph}</Button>")], good: [jsx(`${UI("Input", "input")}\n${UI("Field", "fieldset")}`, '<Field label="Email"><Input /></Field>'), jsx(UI("Command", "command"), "<Command.Input />"), jsx(UI("LanguagePicker", "language-picker"), "<LanguagePicker />"), jsx(`${UI("Button", "button")}\n${UI("Icon", "icons")}`, '<><Button accessibilityLabel="Add"><Icon icon={X} /></Button><Button leftSection={<Icon icon={X} />}>Add</Button><Button>{label}</Button><Button {...props} /></>')] },
  VDN033: { bad: [jsx(UI("Text", "text"), "<Text allowFontScaling={false}>Hi</Text>"), jsx(UI("Text", "text"), "<Text maxFontSizeMultiplier={1.2}>Hi</Text>")], good: [jsx(UI("Text", "text"), "<Text maxFontSizeMultiplier={2.5}>Hi</Text>")] },
  VDN034: { bad: [`${RN("View")}\n${UI("Text", "text")}\nexport const A = () => { const theme = useTheme(); return <View style={{ height: theme.size.sm }}><Text>Hi</Text></View>; };`, `${RN("View")}\n${UI("Text", "text")}\nexport const A = ({ theme }: { theme: Theme }) => <View style={{ height: theme.size.md }}><Text>Hi</Text></View>;`], good: [`${RN("View, ScrollView")}\n${UI("Text", "text")}\nexport const A = ({ theme }: { theme: Theme }) => <><View style={{ minHeight: theme.size.md }}><Text>Hi</Text></View><View style={{ height: "100%" }}><Text>Hi</Text></View><View style={{ height: theme.size.md }}><ScrollView><Text>Hi</Text></ScrollView></View></>;`] },
  VDN035: { bad: ['import { IconCheck } from "@tabler/icons-react-native";\nexport const A = IconCheck;'], good: ['import IconCheck from "@tabler/icons-react-native/IconCheck";\nimport type { Icon } from "@tabler/icons-react-native";\nexport const A = IconCheck;'] },
  VDN037: { bad: [jsx(`${UI("Heading", "text")}\n${UI("Icon", "icons")}`, '<Heading leftSection={<Icon icon={X} size="md" />}>Team</Heading>'), jsx(`${UI("Button", "button")}\n${UI("Icon", "icons")}`, '<Button leftSection={<Icon icon={X} size="sm" />}>Add</Button>'), jsx(`${UI("Button", "button")}\n${UI("Icon", "icons")}`, '<Button accessibilityLabel="Add"><Icon icon={X} size={16} /></Button>')], good: [jsx(`${UI("Heading", "text")}\n${UI("Icon", "icons")}`, '<Heading leftSection={<Icon icon={X} />}>Team</Heading>'), jsx(`${UI("Button", "button")}\n${UI("Icon", "icons")}`, '<Button leftSection={<Icon icon={X} />}>Add</Button>'), jsx(UI("Icon", "icons"), '<Icon icon={X} size="sm" />')] },
  VDN036: { bad: [jsx(RN("View"), "<View>Hello</View>"), jsx(UI("Surface", "core"), '<Surface>{"Hello"}</Surface>')], good: [jsx(`${RN("View")}\n${UI("Button", "button")}`, "<View>{children}<Button>Save</Button></View>")] },
  VDN090: { bad: ["// virtari-allow VDN021\nexport const a = 1;", "// virtari-allow VDN021: chart cursor follows the finger\nexport const a = 1;", "// virtari-allow VDN021: too short\nexport const a = 1;"], good: ["// The virtari-allow comment is explained in the rules.\nexport const a = 'virtari-allow VDN021';"] },
};

test("every rule has a failing sample that trips only that rule, and a passing one", (t) => {
  assert.deepEqual(Object.keys(SAMPLES).sort(), Object.keys(RULES).sort());
  for (const [rule, { bad, good, files }] of Object.entries(SAMPLES)) {
    const cwd = project(t, { ...files, ...Object.fromEntries([...bad.map((code, index) => [`src/bad${index}.tsx`, code]), ...good.map((code, index) => [`src/good${index}.tsx`, code])]) });
    for (const [index, code] of bad.entries()) assert.deepEqual(rulesOf(runCheck({ cwd, inventory, paths: [`src/bad${index}.tsx`] })), [rule], `${rule} expected alone for:\n${code}`);
    for (const [index, code] of good.entries()) assert.deepEqual(runCheck({ cwd, inventory, paths: [`src/good${index}.tsx`] }).findings, [], `${rule} good sample:\n${code}`);
  }
});

test("a realistic screen passes", (t) => {
  const cwd = project(t, { "src/Screen.tsx": `import { useState } from "react";
import { FlatList, Image, ScrollView, StyleSheet, View, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import { Surface, createStyles, useTheme, type Theme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { Icon } from "@virtari-packages/native-icons";
import { Field } from "@virtari-packages/native-fieldset";
import { Input } from "@virtari-packages/native-input";
import { Heading, Text } from "@virtari-packages/native-text";
const TONES: Record<string, keyof Theme["color"]> = { good: "successText", bad: "dangerText" };
const LIMIT = 12;
const useStyles = createStyles((t) => ({ row: { flexDirection: "row", gap: t.spacing.clusterGap, alignItems: "center" }, line: { height: StyleSheet.hairlineWidth, backgroundColor: t.color.divider } }));
const box = (theme: Theme, on: boolean): ViewStyle => ({ opacity: on ? 1 : theme.opacity.disabled, padding: theme.space[on ? 4 : 2] });
export function Screen({ tone, ...props }: { tone: string }) {
  const theme = useTheme();
  const styles = useStyles();
  const { color } = theme;
  const [items] = useState(Array.from({ length: LIMIT }, (_, index) => index * 16));
  return (
    <SafeAreaView style={{ flex: 1 }} edges={["left", "right"]}>
      {/* <Text> in a comment, style={{ width: 320 }} and "#ff0000" are prose. */}
      <ScrollView contentContainerStyle={[styles.row, box(theme, true)]} keyboardShouldPersistTaps="handled">
        <Heading level={1}>Plans</Heading>
        <Text style={{ color: theme.color[TONES[tone]!], flexShrink: 1 }}>{items.length} left</Text>
        <Image source={{ uri: "https://example.com/a.png", width: 320, height: 200 }} style={{ width: "100%", aspectRatio: 16 / 9 }} />
        <Field label="Name"><Input /></Field>
        <Surface role="surface" radius={theme.radius.card} style={{ padding: theme.spacing.slotGap, borderColor: color.border }}><Text>Hi</Text></Surface>
        <Button accessibilityLabel="Add" size="lg"><Icon icon={IconPlus} color="danger" /></Button>
      </ScrollView>
      <FlatList data={items} renderItem={({ item }) => <Text>{item}</Text>} ItemSeparatorComponent={() => <View style={styles.line} />} />
    </SafeAreaView>
  );
}
` });
  const result = runCheck({ cwd, inventory });
  assert.deepEqual(result.findings, []);
  assert.ok(result.inventory.tokens > 400);
});

test("values cannot hide behind constants, tables, conditionals, spreads or helpers", (t) => {
  const cwd = project(t, { "src/a.tsx": `import { View, Platform } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
const SIZES = { sm: 31, md: 47 };
const base = { padding: 13 };
const make = (on: boolean) => ({ borderRadius: on ? 5 : 0 });
export const A = ({ on, x }) => (<>
  <View style={{ width: SIZES.md }} />
  <View style={{ ...base }} />
  <View style={make(on)} />
  <View style={on && [{ gap: 7 }]} />
  <View style={{ marginTop: Platform.select({ ios: 3, default: 0 }) }} />
  <View style={{ top: Math.max(x, 9) }} />
  <Animated.View style={useAnimatedStyle(() => ({ height: 21 }))} />
</>);
` });
  assert.deepEqual(runCheck({ cwd, inventory }).findings.map((finding) => `${finding.line}:${finding.rule}`), ["4:VDN002", "5:VDN004", "7:VDN003", "10:VDN002", "11:VDN002", "12:VDN002", "13:VDN003"]);
});

test("a shadowed name is not the theme", (t) => {
  const cwd = project(t, { "src/a.tsx": 'import { useTheme } from "@virtari-packages/native-core";\nexport const f = (list) => { const theme = useTheme(); return [theme.color.text, list.map((theme) => theme.color.whatever)]; };' });
  assert.deepEqual(runCheck({ cwd, inventory }).findings, []);
});

test("findings name the closest real name and the exact step", (t) => {
  const cwd = project(t, { "src/a.tsx": style("color: theme.color.mutedText, gap: 16, padding: 13, margin: theme.stackGap") });
  const messages = runCheck({ cwd, inventory }).findings.map((finding) => finding.message).join("\n");
  assert.match(messages, /theme\.color\.textMuted/);
  assert.match(messages, /16 is theme\.space\[4\]/);
  assert.match(messages, /13 is not on the scale; the nearest steps are theme\.space\[3\] = 12 and theme\.space\[3\.5\] = 14/);
  assert.match(messages, /Did you mean theme\.spacing\.stackGap/);
});

test("one exception waives one finding, is reported, and can be audited away", (t) => {
  const cwd = project(t, { "src/a.tsx": `import { View } from "react-native";
export const A = () => (<>
  {/* virtari-allow VDN021: chart cursor follows the finger */}
  <View style={{ position: "absolute" }} />
  <View style={{ position: "absolute" }} />
  <View style={{ position: "absolute" }} /> {/* virtari-allow VDN021: unread dot sits on its avatar */}
</>);
` });
  const result = runCheck({ cwd, inventory });
  assert.deepEqual(result.findings.map((finding) => `${finding.line}:${finding.rule}`), ["5:VDN021"]);
  assert.deepEqual(result.allowed.map((entry) => entry.reason), ["chart cursor follows the finger", "unread dot sits on its avatar"]);
  assert.equal(runCheck({ cwd, inventory, allow: false }).findings.length, 3);
});

test("the command exits 1 on findings and 0 when clean", (t) => {
  const cwd = project(t, { "src/a.tsx": style("padding: 13"), "ios/b.tsx": style("padding: 13"), "src/a.test.tsx": style("padding: 13") });
  const run = (...args) => spawnSync(process.execPath, [checker, "--cwd", cwd, "--inventory", inventory[0], ...args], { encoding: "utf8" });
  const failing = run("--json");
  assert.equal(failing.status, 1, failing.stderr);
  assert.equal(JSON.parse(failing.stdout).findings.length, 1);
  assert.match(run().stdout, /VDN002 raw-spacing/);
  writeFileSync(path.join(cwd, "src/a.tsx"), style("padding: theme.space[3]"));
  assert.equal(run().status, 0);
  assert.equal(run("--rules").status, 0);
  assert.equal(run("--nope").status, 1);
});

test("checks sources in memory against the names of this repository's theme", () => {
  const files = [{ path: "Screen.tsx", text: 'import { useTheme } from "@virtari-packages/native-core";\nexport function Screen() { const theme = useTheme(); return <View style={{ backgroundColor: "#fff", borderColor: theme.color.foo }} />; }' }];
  const result = checkSources({ files, ts });
  assert.deepEqual(result.findings.map(({ file, rule }) => [file, rule]), [["Screen.tsx", "VDN001"], ["Screen.tsx", "VDN010"]]);
  assert.deepEqual([result.ok, result.files, result.notices], [false, 1, []]);
});
