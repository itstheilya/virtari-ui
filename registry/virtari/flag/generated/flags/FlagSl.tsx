// AUTO-GENERATED. DO NOT EDIT. Source: flag-icons/flags/4x3/sl.svg
import type { FC } from "react";
import { cn } from "../../../../lib/utils/cn";
import type { FlagCoreProps } from "../../Flag";

const FlagSl: FC<FlagCoreProps> = ({
  size,
  rounded = true,
  title,
  className,
  style,
  ...rest
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 640 480"
    className={cn("vds-flag", className)}
    data-size={typeof size === "string" ? size : undefined}
    data-rounded={rounded === false ? undefined : rounded === "full" ? "full" : ""}
    data-code="sl"
    role={title ? "img" : undefined}
    aria-hidden={title ? undefined : true}
    aria-label={title}
    focusable="false"
    style={typeof size === "number" ? { inlineSize: size, ...style } : style}
    {...rest}
  >
    {title ? <title>{title}</title> : null}
    <g fillRule="evenodd">
    <path fill="#0000cd" d="M0 320.3h640V480H0z"/>
    <path fill="#fff" d="M0 160.7h640v159.6H0z"/>
    <path fill="#00cd00" d="M0 0h640v160.7H0z"/>
  </g>
  </svg>
);

export default FlagSl;
