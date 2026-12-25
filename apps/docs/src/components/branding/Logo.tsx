import type { CSSProperties, SVGProps } from 'react';

/*
 * Virtari logo — single source of truth.
 *
 *   variant="wordmark"  full Virtari logotype + symbol (339×104).
 *                       Use in expanded sidebars, auth topbar, marketing.
 *   variant="mark"      symbol-only (121×104). Use in compact slots:
 *                       collapsed sidebar, mobile header, app icons.
 *
 * Both variants paint with `currentColor`, inherited from the hosting
 * surface so the mark follows light, dark and colored contexts.
 * Consumers can override by setting `color` on the parent element —
 * e.g. the auth hero forces white over the deep-space background.
 */

export type LogoVariant = 'wordmark' | 'mark';

interface LogoProps extends Omit<SVGProps<SVGSVGElement>, 'viewBox'> {
  variant?: LogoVariant;
  /** Render height. Width follows from the intrinsic viewBox ratio.
   *  Defaults to `1em` so the logo scales with surrounding font-size. */
  height?: number | string;
  /** Accessible label. Omit for purely decorative use; the SVG is then
   *  marked aria-hidden so AT skips past it. */
  title?: string;
  className?: string;
  style?: CSSProperties;
}

const WORDMARK_VIEWBOX = '0 0 339 104';
const MARK_VIEWBOX = '0 0 121 104';

// Symbol paths — shared between wordmark and mark.
const SymbolPaths = () => (
  <>
    <path d="M120.141 0H82.4184L37.0549 103.759H61.3065C69.5187 103.759 76.9803 98.7214 80.4169 90.8613L120.141 0Z" fill="currentColor" />
    <path d="M0 17.3174L36.288 17.3898L48.6791 44.854C50.5816 49.3029 50.4964 54.4126 48.4481 58.7861L32.9888 92.1627L0 17.3174Z" fill="currentColor" />
  </>
);

/** The symbol in two parts, for places that move them apart. Always decorative: the name stands beside it. */
export function LogoMark({ className }: { className?: string }) {
  return <svg className={className} viewBox={MARK_VIEWBOX} fill="none" aria-hidden="true" focusable="false"><SymbolPaths /></svg>;
}

// Wordmark paths — `Virtari` letterforms, positioned to the right of the symbol.
const WordmarkPaths = () => (
  <>
    <path d="M329.771 52.7914H338.118V87.0003H329.771V52.7914ZM334.013 48.3784C332.781 48.3784 331.744 47.9793 330.9 47.1811C330.056 46.3601 329.634 45.3338 329.634 44.1023C329.634 42.8936 330.056 41.8787 330.9 41.0577C331.744 40.2367 332.77 39.8262 333.979 39.8262C335.188 39.8262 336.202 40.2367 337.023 41.0577C337.867 41.8787 338.289 42.8936 338.289 44.1023C338.289 45.3338 337.879 46.3601 337.058 47.1811C336.237 47.9793 335.222 48.3784 334.013 48.3784Z" fill="currentColor" />
    <path d="M304.55 86.9998L304.515 52.7909H312.862L312.897 55.8355C314.06 54.6039 315.451 53.6347 317.07 52.9277C318.689 52.1979 320.434 51.833 322.304 51.833C323.558 51.833 324.813 52.0155 326.067 52.3803L322.783 60.7958C321.916 60.4537 321.05 60.2826 320.183 60.2826C318.838 60.2826 317.606 60.6133 316.489 61.2747C315.394 61.9132 314.516 62.7913 313.854 63.9088C313.216 65.0035 312.897 66.2236 312.897 67.5691V86.9998H304.55Z" fill="currentColor" />
    <path d="M289.352 52.7909H297.699V86.9998H289.352L288.975 82.7579C288.04 84.2859 286.797 85.5288 285.247 86.4867C283.719 87.4217 281.906 87.8893 279.807 87.8893C277.276 87.8893 274.904 87.4103 272.692 86.4525C270.48 85.4946 268.53 84.1719 266.842 82.4842C265.177 80.7966 263.866 78.8467 262.908 76.6345C261.973 74.4223 261.506 72.0505 261.506 69.519C261.506 67.0788 261.95 64.7868 262.84 62.643C263.752 60.4993 265.018 58.6178 266.637 56.9986C268.256 55.3793 270.126 54.1136 272.247 53.2014C274.368 52.2891 276.649 51.833 279.089 51.833C281.347 51.833 283.365 52.3347 285.144 53.3382C286.946 54.3417 288.474 55.6188 289.728 57.1696L289.352 52.7909ZM279.602 79.8501C281.381 79.8501 282.955 79.4054 284.323 78.516C285.691 77.6266 286.763 76.4292 287.539 74.9241C288.314 73.3961 288.702 71.7198 288.702 69.8953C288.702 68.0481 288.314 66.3718 287.539 64.8666C286.763 63.3386 285.68 62.1299 284.289 61.2405C282.92 60.351 281.358 59.9063 279.602 59.9063C277.846 59.9063 276.238 60.3624 274.779 61.2747C273.342 62.1641 272.19 63.3614 271.324 64.8666C270.48 66.3718 270.058 68.0481 270.058 69.8953C270.058 71.7426 270.491 73.4189 271.358 74.9241C272.224 76.4292 273.376 77.6266 274.813 78.516C276.272 79.4054 277.869 79.8501 279.602 79.8501Z" fill="currentColor" />
    <path d="M258.175 61.1384H251.539V87.0004H243.192V61.1384H238.129V52.7914H243.192V42.0498H251.539V52.7914H258.175V61.1384Z" fill="currentColor" />
    <path d="M213.548 86.9998L213.514 52.7909H221.861L221.895 55.8355C223.058 54.6039 224.45 53.6347 226.069 52.9277C227.688 52.1979 229.433 51.833 231.303 51.833C232.557 51.833 233.811 52.0155 235.066 52.3803L231.782 60.7958C230.915 60.4537 230.048 60.2826 229.182 60.2826C227.836 60.2826 226.605 60.6133 225.487 61.2747C224.393 61.9132 223.515 62.7913 222.853 63.9088C222.215 65.0035 221.895 66.2236 221.895 67.5691V86.9998H213.548Z" fill="currentColor" />
    <path d="M197.212 52.7914H205.559V87.0003H197.212V52.7914ZM201.453 48.3784C200.222 48.3784 199.184 47.9793 198.34 47.1811C197.497 46.3601 197.075 45.3338 197.075 44.1023C197.075 42.8936 197.497 41.8787 198.34 41.0577C199.184 40.2367 200.211 39.8262 201.419 39.8262C202.628 39.8262 203.643 40.2367 204.464 41.0577C205.308 41.8787 205.73 42.8936 205.73 44.1023C205.73 45.3338 205.319 46.3601 204.498 47.1811C203.677 47.9793 202.662 48.3784 201.453 48.3784Z" fill="currentColor" />
    <path d="M165.149 87L147.771 39.1074H156.631L170.486 77.2504L184.375 39.1074H193.2L175.822 87H165.149Z" fill="currentColor" />
  </>
);

export function Logo({
  variant = 'wordmark',
  height = '1em',
  title,
  className,
  style,
  ...rest
}: LogoProps) {
  const decorative = !title;
  const viewBox = variant === 'mark' ? MARK_VIEWBOX : WORDMARK_VIEWBOX;

  return (
    <svg
      {...rest}
      viewBox={viewBox}
      height={height}
      focusable="false"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? 'presentation' : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={title}
      className={className}
      style={{ display: 'block', flex: '0 0 auto', width: 'auto', aspectRatio: variant === 'mark' ? '121 / 104' : '339 / 104', ...style }}
    >
      {title ? <title>{title}</title> : null}
      <SymbolPaths />
      {variant === 'wordmark' && <WordmarkPaths />}
    </svg>
  );
}

export default Logo;
