// AUTO-GENERATED. DO NOT EDIT. Source: flag-icons/flags/4x3/ag.svg
import { useId, type FC } from "react";
import { cn } from "../../../../lib/utils/cn";
import type { FlagCoreProps } from "../../Flag";

const FlagAg: FC<FlagCoreProps> = ({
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
    data-code="ag"
    role={title ? "img" : undefined}
    aria-hidden={title ? undefined : true}
    aria-label={title}
    focusable="false"
    style={typeof size === "number" ? { inlineSize: size, ...style } : style}
    {...rest}
  >
    {title ? <title>{title}</title> : null}
    <defs>
    <clipPath id={`${uid}ag-a`}>
      <path fillOpacity=".7" d="M-79.7 0H603v512H-79.7z"/>
    </clipPath>
  </defs>
  <g fillRule="evenodd" clipPath={`url(#${uid}ag-a)`} transform="translate(74.7)scale(.9375)">
    <path fill="#fff" d="M-79.7 0H603v512H-79.7z"/>
    <path fill="#000001" d="M-79.6 0H603v204.8H-79.7z"/>
    <path fill="#0072c6" d="M21.3 203.2h480v112h-480z"/>
    <path fill="#ce1126" d="M603 .1V512H261.6L603 0zM-79.7.1V512h341.3L-79.7 0z"/>
    <path fill="#fcd116" d="M440.4 203.3 364 184l64.9-49-79.7 11.4 41-69.5-70.7 41L332.3 37l-47.9 63.8-19.3-74-21.7 76.3-47.8-65 13.7 83.2L138.5 78l41 69.5-77.4-12.5 63.8 47.8L86 203.3z"/>
  </g>
  </svg>
  );
};

export default FlagAg;
