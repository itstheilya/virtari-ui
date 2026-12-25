import { lazy, Suspense, useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Select, SelectContent, SelectField, SelectItem, SelectTrigger, SelectValue } from "@virtari-packages/react-select";
import { COMPONENT_COUNT } from "./catalog";
import { AI_COUNTS } from "./counts";
import { useSite } from "./useSite";

const INSTALL = "pnpm dlx virtari@latest init";
/** The React Native registry has its own address, which init saves in the project. */
const INSTALL_NATIVE = "npx virtari init --registry https://raw.githubusercontent.com/itstheilya/virtari-ui/main/native/registry.json";

/* The code viewer brings its language parsers, so it comes after the page. */
const CodeBlock = lazy(() => import("@virtari-packages/react-code").then(module => ({ default: module.CodeBlock })));

const PROPS = {
  variant: ["solid", "soft", "outline", "ghost"],
  color: ["primary", "success", "danger", "contrast"],
  size: ["sm", "md", "lg", "xl"],
} as const;
type Name = keyof typeof PROPS;
type Values = { [Key in Name]: (typeof PROPS)[Key][number] };
const NAMES = Object.keys(PROPS) as Name[];
type Platform = "web" | "native";

/** The install command, the file it leaves in your project, and the button that file makes. Change a prop and the line changes. */
export function Own() {
  const { say, href, number } = useSite();
  const [platform, setPlatform] = useState<Platform>("web");
  const native = platform === "native";
  const command = native ? INSTALL_NATIVE : INSTALL;
  const [values, setValues] = useState<Values>({ variant: "solid", color: "primary", size: "lg" });
  const [edited, setEdited] = useState<Name | null>(null);
  const label = say("Book a table", "رزرو میز");
  const code = [
    `import { Button } from "${native ? "./src/virtari" : "./virtari"}/components/button";`, "",
    `export ${native ? "default " : ""}function App() {`, "  return (", "    <Button",
    ...NAMES.map(name => `      ${name}="${values[name]}"`),
    "    >", `      ${label}`, "    </Button>", "  );", "}",
  ].join("\n");
  const facts: [string, string][] = [
    [number(COMPONENT_COUNT), say("React components", "کامپوننت ری‌اکت")],
    [number(AI_COUNTS.nativePackages), say("React Native packages", "پکیج ری‌اکت نیتیو")],
    [number(AI_COUNTS.skills), say("skills for AI coding tools, with an MCP server", "اسکیل برای ابزارهای کدنویسی هوش مصنوعی، با سرور MCP")],
  ];
  return (
    <section className="site-wrap sec own" aria-labelledby="own-title">
      <div className="own-copy">
        <h2 id="own-title">{say("Installed as source. Yours to edit.", "به‌صورت سورس نصب می‌شود. ویرایشش با شما.")}</h2>
        <p>{say("One command copies a component, its styles and only the parts it needs into your project. React Native has the same components with the same names and props, rebuilt for touch.", "یک فرمان، کامپوننت و استایل‌ها و فقط بخش‌های لازم را در پروژهٔ شما کپی می‌کند. ری‌اکت نیتیو همین کامپوننت‌ها را با همین نام‌ها و پراپ‌ها دارد که برای لمس از نو ساخته شده‌اند.")}</p>
      </div>
      <div className="own-desk" data-theme="dark" data-surface-style="tonal">
        <div className="own-bar">
          <SegmentedControl size="sm" value={platform} onValueChange={next => setPlatform(next as Platform)} aria-label={say("Platform", "پلتفرم")}>
            <SegmentedControlItem value="web">React</SegmentedControlItem>
            <SegmentedControlItem value="native">React Native</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <Suspense fallback={null}>
          <CodeBlock renderer="static" language="bash" filename={say("Terminal", "ترمینال")} code={command} codeLabel={say("Install command", "فرمان نصب")}
            copyLabel={native ? say("Copy React Native install command", "کپی فرمان نصب ری‌اکت نیتیو") : say("Copy React install command", "کپی فرمان نصب ری‌اکت")} />
          <div className="own-edit">
            <CodeBlock renderer="static" language="tsx" filename="App.tsx" code={code} showLineNumbers highlightLines={edited ? [6 + NAMES.indexOf(edited)] : undefined} copyLabel={say("Copy App.tsx", "کپی App.tsx")} />
            <div className="own-result">
              <div className="own-made" aria-live="polite"><Button {...values}>{label}</Button></div>
              <div className="own-props" dir="ltr">{NAMES.map(name => (
                <SelectField key={name} label={name}>{({ controlId }) => (
                  <Select dir="ltr" value={values[name]} onValueChange={next => { setValues(now => ({ ...now, [name]: next })); setEdited(name); }}>
                    <SelectTrigger id={controlId}><SelectValue /></SelectTrigger>
                    <SelectContent>{PROPS[name].map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent>
                  </Select>
                )}</SelectField>
              ))}</div>
            </div>
          </div>
        </Suspense>
      </div>
      <dl className="own-facts">{facts.map(([count, label]) => <div key={label}><dt>{count}</dt><dd>{label}</dd></div>)}</dl>
      <div className="site-actions">
        <Button asChild size="lg"><a href={href("installation")}>{say("Read the install guide", "راهنمای نصب")}</a></Button>
        <Button asChild size="lg" variant="ghost" color="contrast"><a href={href("ai-integration")}>{say("Set up AI tools", "راه‌اندازی ابزار هوش مصنوعی")}</a></Button>
      </div>
    </section>
  );
}
