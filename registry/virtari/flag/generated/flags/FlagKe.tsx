// AUTO-GENERATED. DO NOT EDIT. Source: flag-icons/flags/4x3/ke.svg
import { useId, type FC } from "react";
import { cn } from "../../../../lib/utils/cn";
import type { FlagCoreProps } from "../../Flag";

const FlagKe: FC<FlagCoreProps> = ({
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
    data-code="ke"
    role={title ? "img" : undefined}
    aria-hidden={title ? undefined : true}
    aria-label={title}
    focusable="false"
    style={typeof size === "number" ? { inlineSize: size, ...style } : style}
    {...rest}
  >
    {title ? <title>{title}</title> : null}
    <defs>
    <path id={`${uid}ke-a`} strokeMiterlimit="10" d="m-28.6 47.5 1.8 1 46.7-81c2.7-.6 4.2-3.2 5.7-5.8 1-1.8 5-8.7 6.7-17.7a58 58 0 0 0-11.9 14.7c-1.5 2.6-3 5.2-2.3 7.9z"/>
  </defs>
  <path fill="#fff" d="M0 0h640v480H0z"/>
  <path fill="#000001" d="M0 0h640v144H0z"/>
  <path fill="#060" d="M0 336h640v144H0z"/>
  <g id={`${uid}ke-b`} transform="matrix(3 0 0 3 320 240)">
    <use xlinkHref={`#${uid}ke-a`} width="100%" height="100%" stroke="#000"/>
    <use xlinkHref={`#${uid}ke-a`} width="100%" height="100%" fill="#fff"/>
  </g>
  <use xlinkHref={`#${uid}ke-b`} width="100%" height="100%" transform="matrix(-1 0 0 1 640 0)"/>
  <path fill="#b00" d="M640.5 168H377c-9-24-39-72-57-72s-48 48-57 72H-.2v144H263c9 24 39 72 57 72s48-48 57-72h263.5z"/>
  <path id={`${uid}ke-c`} d="M377 312c9-24 15-48 15-72s-6-48-15-72c-9 24-15 48-15 72s6 48 15 72"/>
  <use xlinkHref={`#${uid}ke-c`} width="100%" height="100%" transform="matrix(-1 0 0 1 640 0)"/>
  <g fill="#fff" transform="matrix(3 0 0 3 320 240)">
    <ellipse rx="4" ry="6"/>
    <path id={`${uid}ke-d`} d="M1 5.8s4 8 4 21-4 21-4 21z"/>
    <use xlinkHref={`#${uid}ke-d`} width="100%" height="100%" transform="scale(-1)"/>
    <use xlinkHref={`#${uid}ke-d`} width="100%" height="100%" transform="scale(-1 1)"/>
    <use xlinkHref={`#${uid}ke-d`} width="100%" height="100%" transform="scale(1 -1)"/>
  </g>
  </svg>
  );
};

export default FlagKe;
