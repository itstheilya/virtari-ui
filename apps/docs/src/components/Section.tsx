import { Children, Fragment, createContext, isValidElement, useContext, useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { Stack as VdsStack, Cluster, type StackProps, type ClusterProps } from "@virtari-packages/react-layout";
import { Button } from "@virtari-packages/react-button";
import { CodeBlock } from "@virtari-packages/react-code";
import { Table } from "@virtari-packages/react-table";
import { Heading, Text } from "@virtari-packages/react-text";
import { IconCode } from "@virtari-packages/react-icons";
import { findExample, loadPageSource } from "../site/exampleSource";
import { useSite } from "../site/useSite";

/** The component page being shown, or null on guides, where nothing is framed. */
export const PreviewPage = createContext<string | null>(null);

const REFERENCE = /^(api|props|usage|import|install|accessib|keyboard|notes?\b|tokens\b|when to use)/i;

function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap(child =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment ? flatten(child.props.children) : [child]);
}

const isProse = (node: ReactNode) => typeof node === "string" ||
  (isValidElement(node) && (node.type === CodeBlock || node.type === Table || node.type === "p" || node.type === "ul" || node.type === "h3"));

/** Splits an example into live parts, which get a frame, and prose or code, which do not. */
function group(children: ReactNode) {
  const runs: { live: boolean; nodes: ReactNode[] }[] = [];
  for (const node of flatten(children)) {
    const live = !isProse(node);
    const last = runs[runs.length - 1];
    if (last?.live === live) last.nodes.push(node);
    else runs.push({ live, nodes: [node] });
  }
  return runs;
}

/** Sample links name made-up addresses (/pricing, #files). Following one would leave the docs for a missing page. */
function holdSampleLink(event: MouseEvent) {
  const href = (event.target as Element).closest?.("a[href]")?.getAttribute("href") ?? "";
  if (href.startsWith("/") || (href.startsWith("#") && !href.startsWith("#/"))) event.preventDefault();
}

function Example({ page, title, children }: { page: string; title: string; children: ReactNode }) {
  const { say } = useSite();
  const [code, setCode] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let current = true;
    void loadPageSource(page).then(source => { if (current && source) setCode(findExample(source, title)); });
    return () => { current = false; };
  }, [page, title]);
  const runs = group(children);
  const firstLive = runs.findIndex(run => run.live);
  return <>{runs.map((run, index) => run.live
    ? <div className="preview" key={index}>
        <div className="preview-body" onClick={holdSampleLink}>{run.nodes}</div>
        {index === firstLive && code && <div className="preview-foot">
          <Button variant="ghost" color="contrast" size="sm" aria-expanded={open} leftSection={<IconCode size={16} />} onClick={() => setOpen(value => !value)}>{open ? say("Hide code", "پنهان کردن کد") : say("Show code", "نمایش کد")}</Button>
        </div>}
        {index === firstLive && code && open && <div className="preview-code" dir="ltr"><CodeBlock renderer="static" language="tsx" code={code} /></div>}
      </div>
    : <Fragment key={index}>{run.nodes}</Fragment>)}</>;
}

export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  const page = useContext(PreviewPage);
  return (
    <VdsStack as="section" className="docs-section" gap="md">
      <Heading level={2} size="6" className="docs-section-title">{title}</Heading>
      {description && <Text as="p" size="3" tone="muted" leading="relaxed" className="docs-section-description">{description}</Text>}
      {page && !REFERENCE.test(title) ? <Example page={page} title={title}>{children}</Example> : children}
    </VdsStack>
  );
}

export function Row({ className, ...props }: ClusterProps) {
  return <Cluster {...props} className={["docs-row", className].filter(Boolean).join(" ")} />;
}

export function Stack({ className, ...props }: StackProps) {
  return <VdsStack {...props} className={["docs-stack", className].filter(Boolean).join(" ")} />;
}
