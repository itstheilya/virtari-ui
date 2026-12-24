import type { PluginElementRenderProps } from "@yoopta/editor";
import { safeFrameUrl } from "../safe-url";

type EmbedProps = {
  provider?: { type?: string | null; embedUrl?: string | null } | null;
  sizes?: { width?: number | string; height?: number | string };
};

export function EmbedElement({ attributes, children, element }: PluginElementRenderProps) {
  const { provider, sizes } = (element.props ?? {}) as EmbedProps;

  return (
    <div contentEditable={false} {...attributes}>
      <iframe
        title={provider?.type ?? "Embed"}
        src={safeFrameUrl(provider?.embedUrl)}
        width={sizes?.width}
        height={sizes?.height}
        allowFullScreen
        style={{ border: 0 }}
      />
      {children}
    </div>
  );
}
