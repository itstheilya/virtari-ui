// AUTO-GENERATED. DO NOT EDIT. Source: flag-icons/flags/4x3/sd.svg
import { useId, type FC } from "react";
import { cn } from "../../../../lib/utils/cn";
import type { FlagCoreProps } from "../../Flag";

const FlagSd: FC<FlagCoreProps> = ({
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
    data-code="sd"
    role={title ? "img" : undefined}
    aria-hidden={title ? undefined : true}
    aria-label={title}
    focusable="false"
    style={typeof size === "number" ? { inlineSize: size, ...style } : style}
    {...rest}
  >
    {title ? <title>{title}</title> : null}
    <defs>
    <clipPath id={`${uid}sd-a`}>
      <path fillOpacity=".7" d="M0 0h682.7v512H0z"/>
    </clipPath>
  </defs>
  <g fillRule="evenodd" strokeWidth="1pt" clipPath={`url(#${uid}sd-a)`} transform="scale(.9375)">
    <path fill="#000001" d="M0 341.3h1024V512H0z"/>
    <path fill="#fff" d="M0 170.6h1024v170.7H0z"/>
    <path fill="red" d="M0 0h1024.8v170.7H0z"/>
    <path fill="#009a00" d="M0 0v512l341.3-256z"/>
  </g>
  </svg>
  );
};

export default FlagSd;
