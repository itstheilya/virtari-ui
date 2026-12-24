import { Section, type SectionProps } from "./Section";

export type MainProps = SectionProps;

/** The main content of a screen, one per screen. It has no padding, because the sections inside bring theirs. */
export function Main({ nativeID = "main", role = "main", padding = "none", gutter = "none", ...props }: MainProps) {
  return <Section nativeID={nativeID} role={role} padding={padding} gutter={gutter} {...props} />;
}
