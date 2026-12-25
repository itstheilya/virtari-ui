// AUTO-GENERATED. DO NOT EDIT. Source: flag-icons/flags/4x3/cn.svg
import { useId, type FC } from "react";
import { cn } from "../../../../lib/utils/cn";
import type { FlagCoreProps } from "../../Flag";

const FlagCn: FC<FlagCoreProps> = ({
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
    data-code="cn"
    role={title ? "img" : undefined}
    aria-hidden={title ? undefined : true}
    aria-label={title}
    focusable="false"
    style={typeof size === "number" ? { inlineSize: size, ...style } : style}
    {...rest}
  >
    {title ? <title>{title}</title> : null}
    <defs>
    <path id={`${uid}cn-a`} fill="#ff0" d="M-.6.8 0-1 .6.8-1-.3h2z"/>
  </defs>
  <path fill="#ee1c25" d="M0 0h640v480H0z"/>
  <use xlinkHref={`#${uid}cn-a`} width="30" height="20" transform="matrix(71.9991 0 0 72 120 120)"/>
  <use xlinkHref={`#${uid}cn-a`} width="30" height="20" transform="matrix(-12.33562 -20.5871 20.58684 -12.33577 240.3 48)"/>
  <use xlinkHref={`#${uid}cn-a`} width="30" height="20" transform="matrix(-3.38573 -23.75998 23.75968 -3.38578 288 95.8)"/>
  <use xlinkHref={`#${uid}cn-a`} width="30" height="20" transform="matrix(6.5991 -23.0749 23.0746 6.59919 288 168)"/>
  <use xlinkHref={`#${uid}cn-a`} width="30" height="20" transform="matrix(14.9991 -18.73557 18.73533 14.99929 240 216)"/>
  </svg>
  );
};

export default FlagCn;
