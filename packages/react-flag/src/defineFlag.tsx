import { useId, type FC, type ReactNode } from "react";
import { cn } from "@virtari-packages/utils";
import type { FlagCoreProps } from "./Flag";

const componentName = (code: string) =>
  `Flag${code.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("")}`;

function FlagSvg({
  code,
  viewBox,
  children,
  size,
  rounded = true,
  title,
  className,
  style,
  ...rest
}: FlagCoreProps & { code: string; viewBox: string; children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      className={cn("vds-flag", className)}
      data-size={typeof size === "string" ? size : undefined}
      data-rounded={rounded === false ? undefined : rounded === "full" ? "full" : ""}
      data-code={code}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
      style={typeof size === "number" ? { inlineSize: size, ...style } : style}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

/** The shared wrapper of every generated flag whose artwork has no ids. */
export function defineFlag(code: string, viewBox: string, artwork: ReactNode): FC<FlagCoreProps> {
  const Flag: FC<FlagCoreProps> = (props) => (
    <FlagSvg code={code} viewBox={viewBox} {...props}>{artwork}</FlagSvg>
  );
  Flag.displayName = componentName(code);
  return Flag;
}

/**
 * The wrapper of a flag whose artwork has ids. Each instance gets its own
 * prefix, so one flag never resolves a reference to another on the same page.
 */
export function defineScopedFlag(code: string, viewBox: string, artwork: (uid: string) => ReactNode): FC<FlagCoreProps> {
  const Flag: FC<FlagCoreProps> = (props) => {
    const uid = `${useId().replace(/[^\w-]/g, "")}-`;
    return <FlagSvg code={code} viewBox={viewBox} {...props}>{artwork(uid)}</FlagSvg>;
  };
  Flag.displayName = componentName(code);
  return Flag;
}
