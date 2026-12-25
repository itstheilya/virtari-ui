// AUTO-GENERATED. DO NOT EDIT. Source: flag-icons/flags/4x3/cw.svg
import { useId, type FC } from "react";
import { cn } from "../../../../lib/utils/cn";
import type { FlagCoreProps } from "../../Flag";

const FlagCw: FC<FlagCoreProps> = ({
  size,
  rounded = true,
  title,
  className,
  style,
  ...rest
}) => {
  const uid = `${useId().replace(/[^\w-]/g, "")}-`;

  return (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 640 480"
    className={cn("vds-flag", className)}
    data-size={typeof size === "string" ? size : undefined}
    data-rounded={rounded === false ? undefined : rounded === "full" ? "full" : ""}
    data-code="cw"
    role={title ? "img" : undefined}
    aria-hidden={title ? undefined : true}
    aria-label={title}
    focusable="false"
    style={typeof size === "number" ? { inlineSize: size, ...style } : style}
    {...rest}
  >
    {title ? <title>{title}</title> : null}
    <defs>
    <clipPath id={`${uid}cw-a`}>
      <path fillOpacity=".7" d="M0 0h682.7v512H0z"/>
    </clipPath>
    <path id={`${uid}cw-b`} d="m0-1 .2.7H1L.3 0l.2.7L0 .4l-.6.4.2-.7-.5-.4h.7z"/>
  </defs>
  <g clipPath={`url(#${uid}cw-a)`} transform="scale(.94)">
    <path fill="#002b7f" d="M0 0h768v512H0z"/>
    <path fill="#f9e814" d="M0 320h768v64H0z"/>
    <use xlinkHref={`#${uid}cw-b`} width="13500" height="9000" x="2" y="2" fill="#fff" transform="scale(42.67)"/>
    <use xlinkHref={`#${uid}cw-b`} width="13500" height="9000" x="3" y="3" fill="#fff" transform="scale(56.9)"/>
  </g>
  </svg>
  );
};

export default FlagCw;
