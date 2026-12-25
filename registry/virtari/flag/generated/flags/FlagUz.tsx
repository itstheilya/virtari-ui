// AUTO-GENERATED. DO NOT EDIT. Source: flag-icons/flags/4x3/uz.svg
import { useId, type FC } from "react";
import { cn } from "../../../../lib/utils/cn";
import type { FlagCoreProps } from "../../Flag";

const FlagUz: FC<FlagCoreProps> = ({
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
    data-code="uz"
    role={title ? "img" : undefined}
    aria-hidden={title ? undefined : true}
    aria-label={title}
    focusable="false"
    style={typeof size === "number" ? { inlineSize: size, ...style } : style}
    {...rest}
  >
    {title ? <title>{title}</title> : null}
    <path fill="#1eb53a" d="M0 320h640v160H0z"/>
  <path fill="#0099b5" d="M0 0h640v160H0z"/>
  <path fill="#ce1126" d="M0 153.6h640v172.8H0z"/>
  <path fill="#fff" d="M0 163.2h640v153.6H0z"/>
  <circle cx="134.4" cy="76.8" r="57.6" fill="#fff"/>
  <circle cx="153.6" cy="76.8" r="57.6" fill="#0099b5"/>
  <g fill="#fff" transform="translate(261.1 122.9)scale(1.92)">
    <g id={`${uid}uz-e`}>
      <g id={`${uid}uz-d`}>
        <g id={`${uid}uz-c`}>
          <g id={`${uid}uz-b`}>
            <path id={`${uid}uz-a`} d="M0-6-1.9-.3 1 .7"/>
            <use xlinkHref={`#${uid}uz-a`} width="100%" height="100%" transform="scale(-1 1)"/>
          </g>
          <use xlinkHref={`#${uid}uz-b`} width="100%" height="100%" transform="rotate(72)"/>
        </g>
        <use xlinkHref={`#${uid}uz-b`} width="100%" height="100%" transform="rotate(-72)"/>
        <use xlinkHref={`#${uid}uz-c`} width="100%" height="100%" transform="rotate(144)"/>
      </g>
      <use xlinkHref={`#${uid}uz-d`} width="100%" height="100%" y="-24"/>
      <use xlinkHref={`#${uid}uz-d`} width="100%" height="100%" y="-48"/>
    </g>
    <use xlinkHref={`#${uid}uz-e`} width="100%" height="100%" x="24"/>
    <use xlinkHref={`#${uid}uz-e`} width="100%" height="100%" x="48"/>
    <use xlinkHref={`#${uid}uz-d`} width="100%" height="100%" x="-48"/>
    <use xlinkHref={`#${uid}uz-d`} width="100%" height="100%" x="-24"/>
    <use xlinkHref={`#${uid}uz-d`} width="100%" height="100%" x="-24" y="-24"/>
  </g>
  </svg>
  );
};

export default FlagUz;
