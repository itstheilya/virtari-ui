import type { PluginElementRenderProps } from "@yoopta/editor";

/** A code block that says its language, so the style sheet can show it above the code as the other editors do. */
export function CodeElement({ attributes, children, element }: PluginElementRenderProps) {
  const language = (element.props as { language?: unknown } | undefined)?.language;

  return (
    <pre {...attributes} data-language={typeof language === "string" && language ? language : undefined}>
      {children}
    </pre>
  );
}
