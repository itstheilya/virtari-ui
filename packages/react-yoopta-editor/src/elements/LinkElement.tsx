import type { PluginElementRenderProps } from "@yoopta/editor";
import { safeLinkUrl } from "../safe-url";

type LinkProps = {
  url?: string | null;
  target?: string | null;
  rel?: string | null;
  title?: string | null;
};

export function LinkElement({ attributes, children, element }: PluginElementRenderProps) {
  const props = (element.props ?? {}) as LinkProps;

  return (
    <a
      {...attributes}
      href={safeLinkUrl(props.url)}
      target={props.target ?? undefined}
      rel={props.rel ?? undefined}
      title={props.title ?? undefined}
    >
      {children}
    </a>
  );
}
