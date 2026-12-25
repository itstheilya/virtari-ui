// AUTO-GENERATED. DO NOT EDIT. Source: flag-icons/flags/4x3/st.svg
import { useId, type FC } from "react";
import { cn } from "../../../../lib/utils/cn";
import type { FlagCoreProps } from "../../Flag";

const FlagSt: FC<FlagCoreProps> = ({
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
    data-code="st"
    role={title ? "img" : undefined}
    aria-hidden={title ? undefined : true}
    aria-label={title}
    focusable="false"
    style={typeof size === "number" ? { inlineSize: size, ...style } : style}
    {...rest}
  >
    {title ? <title>{title}</title> : null}
    <path fill="#12ad2b" d="M0 0h640v480H0z"/>
  <path fill="#ffce00" d="M0 137.1h640V343H0z"/>
  <path fill="#d21034" d="M0 0v480l240-240"/>
  <g id={`${uid}st-c`} transform="translate(351.6 240)scale(.34286)">
    <g id={`${uid}st-b`}>
      <path id={`${uid}st-a`} fill="#000001" d="M0-200V0h100" transform="rotate(18 0 -200)"/>
      <use xlinkHref={`#${uid}st-a`} width="100%" height="100%" transform="scale(-1 1)"/>
    </g>
    <use xlinkHref={`#${uid}st-b`} width="100%" height="100%" transform="rotate(72)"/>
    <use xlinkHref={`#${uid}st-b`} width="100%" height="100%" transform="rotate(144)"/>
    <use xlinkHref={`#${uid}st-b`} width="100%" height="100%" transform="rotate(-144)"/>
    <use xlinkHref={`#${uid}st-b`} width="100%" height="100%" transform="rotate(-72)"/>
  </g>
  <use xlinkHref={`#${uid}st-c`} width="100%" height="100%" x="700" transform="translate(-523.2)"/>
  </svg>
  );
};

export default FlagSt;
